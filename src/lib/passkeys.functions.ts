import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/browser";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  createPasskeyAuthenticationOptions,
  createPasskeyRegistrationOptions,
  listAdminPasskeys,
  removeAdminPasskey,
  savePasskeyRegistration,
  verifyPasskeyAndCreateLogin,
} from "./passkeys.server";

const registrationSchema = z.object({
  response: z.custom<RegistrationResponseJSON>(
    (value) => typeof value === "object" && value !== null,
  ),
});
const authenticationSchema = z.object({
  response: z.custom<AuthenticationResponseJSON>(
    (value) => typeof value === "object" && value !== null,
  ),
});

export const getPasskeyRegistrationOptions = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const email =
      typeof context.claims["email"] === "string" ? context.claims["email"] : context.userId;
    const options = await createPasskeyRegistrationOptions(context.userId, email);
    return JSON.parse(JSON.stringify(options));
  });

export const finishPasskeyRegistration = createServerFn({ method: "POST" })
  .inputValidator((data) => registrationSchema.parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => savePasskeyRegistration(context.userId, data.response));

export const getPasskeyAuthenticationOptions = createServerFn({ method: "POST" }).handler(
  async () => {
    const options = await createPasskeyAuthenticationOptions();
    return options ? JSON.parse(JSON.stringify(options)) : null;
  },
);

export const finishPasskeyAuthentication = createServerFn({ method: "POST" })
  .inputValidator((data) => authenticationSchema.parse(data))
  .handler(async ({ data }) => verifyPasskeyAndCreateLogin(data.response));

export const getAdminPasskeys = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => listAdminPasskeys(context.userId));

export const deleteAdminPasskey = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => removeAdminPasskey(context.userId, data.id));
