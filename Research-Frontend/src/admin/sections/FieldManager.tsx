import { useEffect, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronDown, Eye, Pencil } from "lucide-react";
import type { AdminOutletContext } from "../AdminLayout";
import type { Community, CommunityField, Field, Location, Video } from "../types";
import { formatDate } from "../utils";
import { getErrorMessage } from "../http";
import Modal from "../components/Modal";

const FieldManager = () => {
  const {
    api,
    status,
    setStatus,
    locations,
    communities,
    fields,
    communityFields,
    loadLocations,
    loadCommunities,
    loadFields,
    loadCommunityFields,
  } = useOutletContext<AdminOutletContext>();
  const [fieldName, setFieldName] = useState("");
  const [fieldDescription, setFieldDescription] = useState("");
  const [assignmentLocationId, setAssignmentLocationId] = useState("");
  const [assignmentCommunityId, setAssignmentCommunityId] = useState("");
  const [assignmentFieldId, setAssignmentFieldId] = useState("");
  const [assignmentDescription, setAssignmentDescription] = useState("");
  const [assignmentFiles, setAssignmentFiles] = useState<FileList | null>(null);
  const [filterLocationId, setFilterLocationId] = useState("");
  const [filterCommunityId, setFilterCommunityId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);
  const [viewAssignment, setViewAssignment] = useState<CommunityField | null>(null);
  const [editField, setEditField] = useState<Field | null>(null);
  const [editFieldName, setEditFieldName] = useState("");
  const [editFieldDescription, setEditFieldDescription] = useState("");
  const [editAssignment, setEditAssignment] = useState<CommunityField | null>(null);
  const [editAssignmentDescription, setEditAssignmentDescription] = useState("");
  const [editFiles, setEditFiles] = useState<FileList | null>(null);
  const [mediaMap, setMediaMap] = useState<Record<string, Video[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isCreatingAssignment, setIsCreatingAssignment] = useState(false);
  const [isUpdatingAssignment, setIsUpdatingAssignment] = useState(false);
  const [showFieldForm, setShowFieldForm] = useState(true);
  const [showAssignmentForm, setShowAssignmentForm] = useState(true);
  const createFilesRef = useRef<HTMLInputElement | null>(null);
  const editFilesRef = useRef<HTMLInputElement | null>(null);

  const fetchAssignments = async (
    options: Parameters<AdminOutletContext["loadCommunityFields"]>[0] = {}
  ) => {
    setIsLoading(true);
    try {
      const meta = await loadCommunityFields(options);
      setTotal(meta.total);
      return meta;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLocations();
    loadCommunities();
    loadFields();
    fetchAssignments({ page: 1, limit });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredCommunities = useMemo(
    () =>
      communities.filter((community) =>
        assignmentLocationId ? community.location_id === assignmentLocationId : true
      ),
    [communities, assignmentLocationId]
  );

  const filteredCommunitiesForList = useMemo(
    () =>
      communities.filter((community) =>
        filterLocationId ? community.location_id === filterLocationId : true
      ),
    [communities, filterLocationId]
  );

  const fieldMap = useMemo(() => {
    const map = new Map<string, Field>();
    fields.forEach((field) => map.set(field.id, field));
    return map;
  }, [fields]);

  const locationMap = useMemo(() => {
    const map = new Map<string, Location>();
    locations.forEach((location) => map.set(location.id, location));
    return map;
  }, [locations]);

  const communityMap = useMemo(() => {
    const map = new Map<string, Community>();
    communities.forEach((community) => map.set(community.id, community));
    return map;
  }, [communities]);

  const uploadMedia = async (communityFieldId: string, filesToUpload: FileList | null) => {
    if (!filesToUpload || filesToUpload.length === 0) return;

    const formData = new FormData();
    Array.from(filesToUpload).forEach((file) => {
      formData.append("media", file);
    });
    formData.append("communityFieldId", communityFieldId);
    await api.post("/api/videos", formData);
  };

  const loadMedia = async (communityFieldId: string) => {
    try {
      const { data } = await api.get("/api/videos", {
        params: { communityFieldId, page: 1, limit: 100 },
      });
      setMediaMap((prev) => ({ ...prev, [communityFieldId]: data.videos || [] }));
    } catch (error) {
      const message = getErrorMessage(error, "Failed to load media");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleCreateField = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    try {
      await api.post("/api/fields", {
        name: fieldName.trim(),
        description: fieldDescription.trim() || undefined,
      });
      setFieldName("");
      setFieldDescription("");
      setShowFieldForm(false);
      await loadFields();
      setStatus("Field created.");
      toast.success("Field created.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to create field");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleCreateAssignment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isCreatingAssignment) return;

    setIsCreatingAssignment(true);
    setStatus(null);
    let communityFieldId: string | undefined;

    try {
      const { data } = await api.post("/api/community-fields", {
        communityId: assignmentCommunityId,
        fieldId: assignmentFieldId,
        description: assignmentDescription.trim() || undefined,
      });
      communityFieldId = data?.communityField?.id as string | undefined;
      if (communityFieldId && assignmentFiles?.length) {
        try {
          await uploadMedia(communityFieldId, assignmentFiles);
          await loadMedia(communityFieldId);
        } catch (mediaError) {
          try {
            await api.delete(`/api/community-fields/${communityFieldId}`);
          } catch {
            // Best-effort cleanup to keep assignment creation atomic from the user perspective.
          }
          throw mediaError;
        }
      }

      setAssignmentFieldId("");
      setAssignmentDescription("");
      setAssignmentFiles(null);
      setShowAssignmentForm(false);
      if (createFilesRef.current) {
        createFilesRef.current.value = "";
      }
      await fetchAssignments({
        locationId: filterLocationId || undefined,
        communityId: filterCommunityId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus("Field assigned.");
      toast.success("Field assigned.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to assign field");
      setStatus(message);
      toast.error(message);
    } finally {
      setIsCreatingAssignment(false);
    }
  };

  const handleUpdateField = async () => {
    if (!editField) return;

    try {
      await api.patch(`/api/fields/${editField.id}`, {
        name: editFieldName.trim() || undefined,
        description: editFieldDescription.trim() || undefined,
      });
      await loadFields();
      await fetchAssignments({
        locationId: filterLocationId || undefined,
        communityId: filterCommunityId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus("Field updated.");
      toast.success("Field updated.");
      setEditField(null);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to update field");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleUpdateAssignment = async () => {
    if (!editAssignment || isUpdatingAssignment) return;

    setIsUpdatingAssignment(true);
    try {
      const nextDescription = editAssignmentDescription.trim();
      const currentDescription = (editAssignment.description || "").trim();
      const descriptionChanged = nextDescription !== currentDescription;
      const hasFiles = Boolean(editFiles?.length);

      if (!descriptionChanged && !hasFiles) {
        setStatus("No changes to save.");
        toast("No changes to save.");
        return;
      }

      if (descriptionChanged) {
        await api.patch(`/api/community-fields/${editAssignment.id}`, {
          description: nextDescription,
        });
      }

      if (editFiles?.length) {
        await uploadMedia(editAssignment.id, editFiles);
        await loadMedia(editAssignment.id);
      }
      await fetchAssignments({
        locationId: filterLocationId || undefined,
        communityId: filterCommunityId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus(hasFiles ? "Media uploaded successfully." : "Field assignment updated.");
      toast.success(hasFiles ? "Media uploaded successfully." : "Field assignment updated.");
      setEditAssignment(null);
    } catch (error) {
      const message = getErrorMessage(error, "Failed to update field assignment");
      setStatus(message);
      toast.error(message);
    } finally {
      setIsUpdatingAssignment(false);
    }
  };

  const handleDeleteField = async (fieldId: string) => {
    try {
      await api.delete(`/api/fields/${fieldId}`);
      await loadFields();
      await fetchAssignments({
        locationId: filterLocationId || undefined,
        communityId: filterCommunityId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus("Field deleted.");
      toast.success("Field deleted.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to delete field");
      setStatus(message);
      toast.error(message);
    }
  };

  const handleDeleteAssignment = async (communityFieldId: string) => {
    try {
      await api.delete(`/api/community-fields/${communityFieldId}`);
      await fetchAssignments({
        locationId: filterLocationId || undefined,
        communityId: filterCommunityId || undefined,
        search: searchTerm || undefined,
        page,
        limit,
      });
      setStatus("Field assignment deleted.");
      toast.success("Field assignment deleted.");
    } catch (error) {
      const message = getErrorMessage(error, "Failed to delete field assignment");
      setStatus(message);
      toast.error(message);
    }
  };

  return (
    <section className="grid gap-6">
      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.25fr]">
        <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/70">Library</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Reusable fields</h2>
              <p className="mt-2 text-sm text-slate-400">
                Keep field names short and reusable across many communities.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowFieldForm((current) => !current)}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200"
            >
              {showFieldForm ? "Hide form" : "New field"}
              <ChevronDown className={`h-4 w-4 transition ${showFieldForm ? "rotate-180" : ""}`} />
            </button>
          </div>

          {showFieldForm ? (
            <form className="mt-6 grid gap-3 rounded-[24px] border border-white/10 bg-slate-950/70 p-4" onSubmit={handleCreateField}>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Field name</label>
                <input
                  type="text"
                  value={fieldName}
                  onChange={(event) => setFieldName(event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                  placeholder="Agricultural & livelihood"
                  required
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Description</label>
                <textarea
                  value={fieldDescription}
                  onChange={(event) => setFieldDescription(event.target.value)}
                  className="mt-2 min-h-[110px] w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-2xl bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white"
              >
                Create field
              </button>
            </form>
          ) : (
            <div className="mt-6 rounded-[24px] border border-white/10 bg-slate-950/70 px-4 py-4 text-sm text-slate-300">
              Create a new field only when an existing one cannot be reused.
            </div>
          )}

          <div className="mt-6 space-y-3">
            {fields.length === 0 ? (
              <p className="rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-6 text-sm text-slate-400">
                No fields created yet.
              </p>
            ) : (
              fields.map((field) => (
                <div
                  key={field.id}
                  className="flex items-center justify-between gap-3 rounded-[22px] border border-white/10 bg-slate-950/70 px-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-white">{field.name}</p>
                    <p className="mt-1 text-sm text-slate-400">{field.description || "No description"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditField(field);
                        setEditFieldName(field.name);
                        setEditFieldDescription(field.description || "");
                      }}
                      className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:border-white/20 hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteField(field.id)}
                      className="rounded-full border border-rose-400/40 px-3 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-rose-200"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-slate-950/70 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/70">Assignment</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Attach fields to communities</h2>
              <p className="mt-2 text-sm text-slate-400">
                Assign existing fields and upload the media that belongs with that record.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAssignmentForm((current) => !current)}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-slate-200"
            >
              {showAssignmentForm ? "Hide form" : "New assignment"}
              <ChevronDown className={`h-4 w-4 transition ${showAssignmentForm ? "rotate-180" : ""}`} />
            </button>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Fields</p>
              <p className="mt-2 text-2xl font-semibold text-white">{fields.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Assignments</p>
              <p className="mt-2 text-2xl font-semibold text-white">{total || communityFields.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Locations</p>
              <p className="mt-2 text-2xl font-semibold text-white">{locations.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Communities</p>
              <p className="mt-2 text-2xl font-semibold text-white">{communities.length}</p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-cyan-300/15 bg-cyan-400/10 px-4 py-3 text-sm text-cyan-50">
            {status || "Use reusable field names first, then create assignments only where needed."}
          </div>

          {showAssignmentForm ? (
            <form className="mt-6 grid gap-3 rounded-[24px] border border-white/10 bg-white/[0.03] p-4" onSubmit={handleCreateAssignment}>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Location</label>
                  <select
                    value={assignmentLocationId}
                    onChange={(event) => {
                      setAssignmentLocationId(event.target.value);
                      setAssignmentCommunityId("");
                    }}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                    required
                  >
                    <option value="">Select location</option>
                    {locations.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Community</label>
                  <select
                    value={assignmentCommunityId}
                    onChange={(event) => setAssignmentCommunityId(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                    required
                  >
                    <option value="">Select community</option>
                    {filteredCommunities.map((community) => (
                      <option key={community.id} value={community.id}>
                        {community.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-[1fr_1.2fr]">
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Field</label>
                  <select
                    value={assignmentFieldId}
                    onChange={(event) => setAssignmentFieldId(event.target.value)}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                    required
                  >
                    <option value="">Select field</option>
                    {fields.map((field) => (
                      <option key={field.id} value={field.id}>
                        {field.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Assignment description</label>
                  <textarea
                    value={assignmentDescription}
                    onChange={(event) => setAssignmentDescription(event.target.value)}
                    className="mt-2 min-h-[96px] w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white focus:border-cyan-300/40 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-400">Media files</label>
                <input
                  ref={createFilesRef}
                  type="file"
                  multiple
                  accept="video/*,image/*"
                  onChange={(event) => setAssignmentFiles(event.target.files)}
                  className="mt-2 w-full rounded-2xl border border-dashed border-white/10 bg-slate-950/60 px-3 py-3 text-xs text-slate-200 file:mr-3 file:rounded-full file:border-0 file:bg-slate-100 file:px-3 file:py-1 file:text-[0.6rem] file:uppercase file:tracking-[0.22em] file:text-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={isCreatingAssignment}
                className="rounded-2xl bg-slate-100 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-white disabled:opacity-50"
              >
                {isCreatingAssignment ? "Creating..." : "Assign field"}
              </button>
            </form>
          ) : (
            <div className="mt-6 rounded-[24px] border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-slate-300">
              Expand the assignment form only when you need to attach a field to a community.
            </div>
          )}
        </div>
      </div>

      <div className="rounded-[28px] border border-white/10 bg-slate-950/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-white">Field assignments</h2>
            <p className="mt-2 text-sm text-slate-400">
              Manage where reusable fields are used and what media belongs there.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2">
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    setPage(1);
                    fetchAssignments({
                      locationId: filterLocationId || undefined,
                      communityId: filterCommunityId || undefined,
                      search: searchTerm || undefined,
                      page: 1,
                      limit,
                    });
                  }
                }}
                className="w-40 bg-transparent text-sm text-slate-200 placeholder:text-slate-500 focus:outline-none"
                placeholder="Search assignments"
              />
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  fetchAssignments({
                    locationId: filterLocationId || undefined,
                    communityId: filterCommunityId || undefined,
                    search: searchTerm || undefined,
                    page: 1,
                    limit,
                  });
                }}
                className="rounded-full bg-white/5 px-3 py-1 text-[0.65rem] uppercase tracking-[0.24em]"
              >
                Search
              </button>
            </div>
            <select
              value={filterLocationId}
              onChange={async (event) => {
                const nextLocationId = event.target.value;
                setFilterLocationId(nextLocationId);
                setFilterCommunityId("");
                setPage(1);
                await fetchAssignments({
                  locationId: nextLocationId || undefined,
                  search: searchTerm || undefined,
                  page: 1,
                  limit,
                });
              }}
              className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-200"
            >
              <option value="">All locations</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
            <select
              value={filterCommunityId}
              onChange={async (event) => {
                const nextCommunityId = event.target.value;
                setFilterCommunityId(nextCommunityId);
                setPage(1);
                await fetchAssignments({
                  locationId: filterLocationId || undefined,
                  communityId: nextCommunityId || undefined,
                  search: searchTerm || undefined,
                  page: 1,
                  limit,
                });
              }}
              className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-200"
            >
              <option value="">All communities</option>
              {filteredCommunitiesForList.map((community) => (
                <option key={community.id} value={community.id}>
                  {community.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6 grid gap-3">
          {isLoading ? (
            <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-sm text-slate-400">
              Loading assignments...
            </p>
          ) : communityFields.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-6 text-sm text-slate-400">
              No field assignments found.
            </p>
          ) : (
            communityFields.map((assignment) => (
              <div
                key={assignment.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-white/10 bg-white/[0.03] px-4 py-4"
              >
                <div className="min-w-0">
                  <p className="text-base font-semibold text-white">{assignment.field_name}</p>
                  <p className="mt-1 text-sm text-slate-400">
                    {assignment.description || "No assignment notes added."}
                  </p>
                  <p className="mt-2 text-xs uppercase tracking-[0.22em] text-slate-500">
                    {assignment.location_name} / {assignment.community_name} · {assignment.media_count} files
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setViewAssignment(assignment);
                      loadMedia(assignment.id);
                    }}
                    className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:border-white/20 hover:text-white"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditAssignment(assignment);
                      setEditAssignmentDescription(assignment.description || "");
                      setEditFiles(null);
                      if (editFilesRef.current) editFilesRef.current.value = "";
                      loadMedia(assignment.id);
                    }}
                    className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:border-white/20 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAssignment(assignment.id)}
                    className="rounded-full border border-rose-400/40 px-3 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-rose-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 flex items-center justify-between text-xs text-slate-400">
          <span>
            Page {page} of {Math.max(1, Math.ceil(total / limit))}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={async () => {
                const nextPage = Math.max(1, page - 1);
                setPage(nextPage);
                await fetchAssignments({
                  locationId: filterLocationId || undefined,
                  communityId: filterCommunityId || undefined,
                  search: searchTerm || undefined,
                  page: nextPage,
                  limit,
                });
              }}
              className="rounded-full border border-white/10 px-3 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= Math.max(1, Math.ceil(total / limit))}
              onClick={async () => {
                const nextPage = page + 1;
                setPage(nextPage);
                await fetchAssignments({
                  locationId: filterLocationId || undefined,
                  communityId: filterCommunityId || undefined,
                  search: searchTerm || undefined,
                  page: nextPage,
                  limit,
                });
              }}
              className="rounded-full border border-white/10 px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <Modal open={Boolean(viewAssignment)} title="Field assignment details" onClose={() => setViewAssignment(null)}>
        {viewAssignment && (
          <div className="space-y-4 text-sm text-slate-200">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Path</p>
              <p className="mt-1">
                {viewAssignment.location_name} / {viewAssignment.community_name} / {viewAssignment.field_name}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Assignment notes</p>
              <p className="mt-1 text-slate-300">{viewAssignment.description || "—"}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Media</p>
              <div className="mt-2 grid gap-2">
                {(mediaMap[viewAssignment.id] || []).length === 0 ? (
                  <p className="text-xs text-slate-400">No media yet.</p>
                ) : (
                  (mediaMap[viewAssignment.id] || []).map((video) => (
                    <div
                      key={video.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                    >
                      {video.thumbnail_url && (
                        <img
                          src={video.thumbnail_url}
                          alt={video.original_name}
                          className="mb-2 h-32 w-full rounded-lg object-cover"
                        />
                      )}
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs text-slate-100">{video.original_name}</p>
                          <p className="text-[0.65rem] text-slate-500">{formatDate(video.created_at)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={video.url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-slate-700 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-slate-200"
                          >
                            View
                          </a>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await api.delete(`/api/videos/${video.id}`);
                                await loadMedia(viewAssignment.id);
                                setStatus("Media deleted.");
                                toast.success("Media deleted.");
                              } catch (error) {
                                const message = getErrorMessage(error, "Failed to delete media");
                                setStatus(message);
                                toast.error(message);
                              }
                            }}
                            className="rounded-full border border-rose-400/60 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-rose-200"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(editField)}
        title="Update field"
        onClose={() => setEditField(null)}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditField(null)}
              className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpdateField}
              className="rounded-full bg-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-900"
            >
              Save changes
            </button>
          </div>
        }
      >
        <div className="grid gap-3">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Name</label>
            <input
              type="text"
              value={editFieldName}
              onChange={(event) => setEditFieldName(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Description</label>
            <textarea
              value={editFieldDescription}
              onChange={(event) => setEditFieldDescription(event.target.value)}
              className="mt-2 min-h-[100px] w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(editAssignment)}
        title="Update field assignment"
        onClose={() => setEditAssignment(null)}
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditAssignment(null)}
              className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpdateAssignment}
              disabled={isUpdatingAssignment}
              className="rounded-full bg-slate-200 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-slate-900 disabled:opacity-50"
            >
              {isUpdatingAssignment ? "Saving..." : "Save changes"}
            </button>
          </div>
        }
      >
        {editAssignment && (
          <div className="grid gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Path</p>
              <p className="mt-2 text-sm text-slate-200">
                {locationMap.get(editAssignment.location_id)?.name || editAssignment.location_name} /{" "}
                {communityMap.get(editAssignment.community_id)?.name || editAssignment.community_name} /{" "}
                {fieldMap.get(editAssignment.field_id)?.name || editAssignment.field_name}
              </p>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Description</label>
              <textarea
                value={editAssignmentDescription}
                onChange={(event) => setEditAssignmentDescription(event.target.value)}
                className="mt-2 min-h-[100px] w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100 focus:border-slate-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Add media</label>
              <input
                ref={editFilesRef}
                type="file"
                multiple
                accept="video/*,image/*"
                onChange={(event) => setEditFiles(event.target.files)}
                className="mt-2 w-full rounded-xl border border-dashed border-slate-700 bg-slate-950/50 px-3 py-2 text-xs text-slate-200 file:mr-3 file:rounded-full file:border-0 file:bg-slate-200 file:px-3 file:py-1 file:text-[0.6rem] file:uppercase file:tracking-widest file:text-slate-900"
              />
            </div>
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Current media</p>
              {(mediaMap[editAssignment.id] || []).map((video) => (
                <div
                  key={video.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3"
                >
                  <p className="min-w-0 truncate text-xs text-slate-100">{video.original_name}</p>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await api.delete(`/api/videos/${video.id}`);
                        await loadMedia(editAssignment.id);
                        setStatus("Media deleted.");
                        toast.success("Media deleted.");
                      } catch (error) {
                        const message = getErrorMessage(error, "Failed to delete media");
                        setStatus(message);
                        toast.error(message);
                      }
                    }}
                    className="rounded-full border border-rose-400/60 px-2 py-1 text-[0.6rem] uppercase tracking-widest text-rose-200"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};

export default FieldManager;
