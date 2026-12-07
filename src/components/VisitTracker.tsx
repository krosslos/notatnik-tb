import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { recordSiteVisit } from "@/lib/visits.functions";
import { claimSiteVisit, VISIT_STORAGE_KEY } from "@/lib/visits";

export function VisitTracker() {
  const queryClient = useQueryClient();
  const record = useServerFn(recordSiteVisit);

  useEffect(() => {
    if (!claimSiteVisit(sessionStorage)) return;
    record()
      .then(({ count }) => queryClient.setQueryData(["site-visits"], count))
      .catch(() => sessionStorage.removeItem(VISIT_STORAGE_KEY));
  }, [queryClient, record]);

  return null;
}
