import { useEffect, useMemo, useState } from "react";
import { getUserFacingErrorMessage } from "@/lib/errorMessage";
import type { FellowResearcher } from "@/types/research";

export const useFellows = () => {
  const apiBaseUrl = useMemo(() => import.meta.env.VITE_API_URL, []);
  const [fellows, setFellows] = useState<FellowResearcher[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    setLoading(true);
    setError(null);

    fetch(`${apiBaseUrl}/api/research-fellows`)
      .then(async (response) => {
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body?.error || "Failed to fetch fellows");
        }
        return response.json();
      })
      .then((data) => {
        if (!isActive) return;
        setFellows(data.fellows || []);
      })
      .catch((err) => {
        if (!isActive) return;
        setError(getUserFacingErrorMessage(err, "Unable to load the researcher list."));
      })
      .finally(() => {
        if (!isActive) return;
        setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [apiBaseUrl]);

  return { fellows, loading, error };
};
