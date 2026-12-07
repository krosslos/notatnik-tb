import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { isoBase64URL } from "@simplewebauthn/server/helpers";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/browser";
import { getRequest } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

function relyingParty() {
  const url = new URL(getRequest().url);
  return { rpID: url.hostname, expectedOrigin: url.origin };
}

async function isAdmin(userId: string) {
  const { data, error } = await supabaseAdmin.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw new Error("Nie udało się zweryfikować uprawnień.");
  return data === true;
}

export async function createPasskeyRegistrationOptions(userId: string, email: string) {
  if (!(await isAdmin(userId))) throw new Error("Brak uprawnień administratora.");
  const { rpID } = relyingParty();
  const { data: existing, error } = await supabaseAdmin
    .from("admin_passkeys")
    .select("credential_id, transports")
    .eq("user_id", userId);
  if (error) throw new Error("Nie udało się przygotować klucza dostępu.");

  const options = await generateRegistrationOptions({
    rpName: "Notatnik – panel administratora",
    rpID,
    userName: email,
    userDisplayName: "Administrator Notatnika",
    userID: new TextEncoder().encode(userId),
    attestationType: "none",
    excludeCredentials: (existing ?? []).map((credential) => ({
      id: credential.credential_id,
      transports: credential.transports,
    })),
    authenticatorSelection: {
      authenticatorAttachment: "platform",
      residentKey: "required",
      userVerification: "required",
    },
  });

  const { error: challengeError } = await supabaseAdmin.from("passkey_challenges").insert({
    challenge: options.challenge,
    user_id: userId,
    kind: "registration",
    expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
  });
  if (challengeError) throw new Error("Nie udało się rozpocząć konfiguracji.");
  return options;
}

export async function savePasskeyRegistration(userId: string, response: RegistrationResponseJSON) {
  if (!(await isAdmin(userId))) throw new Error("Brak uprawnień administratora.");
  const { rpID, expectedOrigin } = relyingParty();
  const clientData = JSON.parse(
    new TextDecoder().decode(isoBase64URL.toBuffer(response.response.clientDataJSON)),
  ) as { challenge?: string };
  if (!clientData.challenge) throw new Error("Nieprawidłowa odpowiedź klucza dostępu.");

  const { data: challenge } = await supabaseAdmin.rpc("consume_passkey_challenge", {
    _challenge: clientData.challenge,
    _kind: "registration",
    _user_id: userId,
  });
  if (!challenge) throw new Error("Sesja konfiguracji wygasła. Spróbuj ponownie.");

  const verification = await verifyRegistrationResponse({
    response,
    expectedChallenge: challenge,
    expectedOrigin,
    expectedRPID: rpID,
    requireUserVerification: true,
  });
  if (!verification.verified) throw new Error("Nie udało się zweryfikować klucza dostępu.");

  const { credential } = verification.registrationInfo;
  const { error } = await supabaseAdmin.from("admin_passkeys").insert({
    user_id: userId,
    credential_id: credential.id,
    public_key: isoBase64URL.fromBuffer(credential.publicKey),
    counter: credential.counter,
    transports: credential.transports ?? [],
  });
  if (error) throw new Error("Nie udało się zapisać klucza dostępu.");
  return { ok: true };
}

export async function createPasskeyAuthenticationOptions() {
  const { rpID } = relyingParty();
  const { count, error } = await supabaseAdmin
    .from("admin_passkeys")
    .select("id", { count: "exact", head: true });
  if (error) throw new Error("Nie udało się sprawdzić kluczy dostępu.");
  if (!count) return null;

  const options = await generateAuthenticationOptions({ rpID, userVerification: "required" });
  const { error: challengeError } = await supabaseAdmin.from("passkey_challenges").insert({
    challenge: options.challenge,
    kind: "authentication",
    expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
  });
  if (challengeError) throw new Error("Nie udało się rozpocząć logowania.");
  return options;
}

export async function verifyPasskeyAndCreateLogin(response: AuthenticationResponseJSON) {
  const { rpID, expectedOrigin } = relyingParty();
  const clientData = JSON.parse(
    new TextDecoder().decode(isoBase64URL.toBuffer(response.response.clientDataJSON)),
  ) as { challenge?: string };
  if (!clientData.challenge) throw new Error("Nieprawidłowa odpowiedź klucza dostępu.");

  const { data: challenge } = await supabaseAdmin.rpc("consume_passkey_challenge", {
    _challenge: clientData.challenge,
    _kind: "authentication",
  });
  if (!challenge) throw new Error("Sesja logowania wygasła. Spróbuj ponownie.");

  const { data: stored, error } = await supabaseAdmin
    .from("admin_passkeys")
    .select("id, user_id, credential_id, public_key, counter, transports")
    .eq("credential_id", response.id)
    .maybeSingle();
  if (error || !stored || !(await isAdmin(stored.user_id)))
    throw new Error("Klucz dostępu nie jest aktywny.");

  const verification = await verifyAuthenticationResponse({
    response,
    expectedChallenge: challenge,
    expectedOrigin,
    expectedRPID: rpID,
    requireUserVerification: true,
    credential: {
      id: stored.credential_id,
      publicKey: isoBase64URL.toBuffer(stored.public_key),
      counter: Number(stored.counter),
      transports: stored.transports,
    },
  });
  if (!verification.verified) throw new Error("Nie udało się potwierdzić tożsamości.");

  const { error: updateError } = await supabaseAdmin
    .from("admin_passkeys")
    .update({
      counter: verification.authenticationInfo.newCounter,
      last_used_at: new Date().toISOString(),
    })
    .eq("id", stored.id);
  if (updateError) throw new Error("Nie udało się zaktualizować klucza dostępu.");

  const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(
    stored.user_id,
  );
  if (userError || !userData.user.email) throw new Error("Nie znaleziono konta administratora.");
  const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
    type: "magiclink",
    email: userData.user.email,
  });
  const tokenHash = linkData?.properties?.hashed_token;
  if (linkError || !tokenHash) throw new Error("Nie udało się utworzyć bezpiecznej sesji.");
  return { tokenHash };
}

export async function listAdminPasskeys(userId: string) {
  if (!(await isAdmin(userId))) throw new Error("Brak uprawnień administratora.");
  const { data, error } = await supabaseAdmin
    .from("admin_passkeys")
    .select("id, created_at, last_used_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Nie udało się wczytać kluczy dostępu.");
  return data;
}

export async function removeAdminPasskey(userId: string, passkeyId: string) {
  if (!(await isAdmin(userId))) throw new Error("Brak uprawnień administratora.");
  const { error } = await supabaseAdmin
    .from("admin_passkeys")
    .delete()
    .eq("id", passkeyId)
    .eq("user_id", userId);
  if (error) throw new Error("Nie udało się usunąć klucza dostępu.");
  return { ok: true };
}
