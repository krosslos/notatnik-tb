import { describe, expect, it } from "vitest";
import { claimSiteVisit, VISIT_STORAGE_KEY } from "@/lib/visits";

function storage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
}

describe("visit counter", () => {
  it("counts the first page view in a tab session", () => {
    expect(claimSiteVisit(storage())).toBe(true);
  });

  it("does not count another page view or refresh in the same tab session", () => {
    const session = storage();
    claimSiteVisit(session);
    expect(claimSiteVisit(session)).toBe(false);
    expect(session.getItem(VISIT_STORAGE_KEY)).toBe("1");
  });
});
