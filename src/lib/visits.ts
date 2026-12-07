export const VISIT_STORAGE_KEY = "notatnik-visit-recorded";

/** Count one visit per browser tab session, not every route change or refresh. */
export function claimSiteVisit(storage: Pick<Storage, "getItem" | "setItem">) {
  if (storage.getItem(VISIT_STORAGE_KEY)) return false;
  storage.setItem(VISIT_STORAGE_KEY, "1");
  return true;
}
