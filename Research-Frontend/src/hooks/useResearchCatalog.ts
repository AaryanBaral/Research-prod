import { useEffect, useMemo, useState } from "react";
import { getUserFacingErrorMessage } from "@/lib/errorMessage";
import type {
  BackendCommunity,
  BackendCommunityField,
  BackendField,
  BackendLocation,
  Community,
  CommunityField,
  Field,
  Location,
} from "@/types/research";

const mapLocation = (location: BackendLocation): Location => ({
  id: location.id,
  title: location.name,
  description: location.description ?? null,
});

const mapCommunity = (community: BackendCommunity): Community => ({
  id: community.id,
  locationId: community.location_id,
  title: community.name,
  description: community.description ?? null,
});

const mapField = (field: BackendField): Field => ({
  id: field.id,
  title: field.name,
  description: field.description ?? null,
});

const mapCommunityField = (communityField: BackendCommunityField): CommunityField => ({
  id: communityField.id,
  communityId: communityField.community_id,
  fieldId: communityField.field_id,
  locationId: communityField.location_id,
  title: communityField.field_name,
  description: communityField.description ?? null,
  locationTitle: communityField.location_name,
  communityTitle: communityField.community_name,
  fieldDescription: communityField.field_description ?? null,
  mediaCount: communityField.media_count,
});

export const useResearchCatalog = () => {
  const apiBaseUrl = useMemo(() => import.meta.env.VITE_API_URL, []);
  const [locations, setLocations] = useState<Location[]>([]);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [communityFields, setCommunityFields] = useState<CommunityField[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    setLoading(true);
    setError(null);

    const fetchJson = async (endpoint: string) => {
      const response = await fetch(`${apiBaseUrl}${endpoint}`);
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body?.error || "Failed to fetch catalog data");
      }
      return response.json();
    };

    Promise.all([
      fetchJson("/api/locations?limit=100"),
      fetchJson("/api/communities?limit=500"),
      fetchJson("/api/fields?limit=500"),
      fetchJson("/api/community-fields?limit=1000"),
    ])
      .then(([locationsResponse, communitiesResponse, fieldsResponse, communityFieldsResponse]) => {
        if (!isActive) return;
        setLocations((locationsResponse.locations || []).map(mapLocation));
        setCommunities((communitiesResponse.communities || []).map(mapCommunity));
        setFields((fieldsResponse.fields || []).map(mapField));
        setCommunityFields((communityFieldsResponse.communityFields || []).map(mapCommunityField));
      })
      .catch((fetchError) => {
        if (!isActive) return;
        setError(getUserFacingErrorMessage(fetchError, "Unable to load the research catalog."));
      })
      .finally(() => {
        if (!isActive) return;
        setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [apiBaseUrl]);

  return { locations, communities, fields, communityFields, loading, error };
};
