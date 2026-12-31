"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, MapPin, Pencil, Trash2, User, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { districts } from "@/lib/data/locations";
import type { Role } from "@/types";

interface ProfileFormProps {
  initialName: string;
  email: string;
  role: Role;
  emailVerified: boolean;
  memberSince: string;
  initialImage: string | null;
  initialDistrict: string;
  initialUpazila: string;
}

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

export function ProfileForm({
  initialName,
  email,
  role,
  emailVerified,
  memberSince,
  initialImage,
  initialDistrict,
  initialUpazila,
}: ProfileFormProps) {
  const router = useRouter();

  // Avatar state
  const [image, setImage] = useState(initialImage ?? "");
  const fileRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [imageMsg, setImageMsg] = useState("");
  const [imageErr, setImageErr] = useState("");

  // Name state (independent from location)
  const [name, setName] = useState(initialName);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(initialName);
  const [savingName, setSavingName] = useState(false);
  const [nameMsg, setNameMsg] = useState("");
  const [nameErr, setNameErr] = useState("");

  // Location state (independent from name)
  const [district, setDistrict] = useState(initialDistrict);
  const [upazila, setUpazila] = useState(initialUpazila);
  const [editingLocation, setEditingLocation] = useState(false);
  const [draftDistrict, setDraftDistrict] = useState(initialDistrict);
  const [draftUpazila, setDraftUpazila] = useState(initialUpazila);
  const [savingLocation, setSavingLocation] = useState(false);
  const [locationMsg, setLocationMsg] = useState("");
  const [locationErr, setLocationErr] = useState("");

  const revokePreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      revokePreview();
    };
  }, []);

  const clearSelectedFile = () => {
    revokePreview();
    setPreview(null);
    setSelectedFile(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImageErr("");
    setImageMsg("");
    setConfirmRemove(false);

    if (!file) {
      clearSelectedFile();
      return;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      clearSelectedFile();
      setImageErr("Only JPG, PNG, and WebP images are allowed.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      clearSelectedFile();
      setImageErr("Image must be 2 MB or smaller.");
      return;
    }

    revokePreview();
    const nextUrl = URL.createObjectURL(file);
    previewUrlRef.current = nextUrl;
    setSelectedFile(file);
    setPreview(nextUrl);
  };

  const uploadImage = async () => {
    if (!selectedFile || uploading) return;
    setUploading(true);
    setImageErr("");
    setImageMsg("");
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      const res = await fetch("/api/profile/image", {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success || !data.url) {
        throw new Error(data?.message || "Failed to upload profile image.");
      }

      setImage(data.url);
      clearSelectedFile();
      setImageMsg("Profile image updated.");
      router.refresh();
    } catch (e) {
      setImageErr(
        e instanceof Error ? e.message : "Failed to upload profile image."
      );
    } finally {
      setUploading(false);
    }
  };

  const removeImage = async () => {
    if (uploading) return;
    setUploading(true);
    setImageErr("");
    setImageMsg("");
    try {
      const res = await fetch("/api/profile/image", { method: "DELETE" });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to remove profile image.");
      }

      setImage("");
      setConfirmRemove(false);
      setImageMsg("Profile image removed.");
      router.refresh();
    } catch (e) {
      setImageErr(
        e instanceof Error ? e.message : "Failed to remove profile image."
      );
    } finally {
      setUploading(false);
    }
  };

  const cancelUpload = () => {
    if (uploading) return;
    clearSelectedFile();
    setImageErr("");
  };

  // Name handlers
  const startNameEdit = () => {
    setDraftName(name);
    setNameErr("");
    setNameMsg("");
    setEditingName(true);
  };

  const cancelNameEdit = () => {
    if (savingName) return;
    setEditingName(false);
    setNameErr("");
  };

  const saveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingName) return;
    setNameMsg("");
    setNameErr("");

    const trimmed = draftName.trim();
    if (trimmed.length < 2) {
      setNameErr("Name must be at least 2 characters.");
      return;
    }

    setSavingName(true);
    try {
      const result = await authClient.updateUser({ name: trimmed });
      if (result?.error) {
        setNameErr(
          result.error.message || "Failed to update name. Please try again."
        );
        return;
      }

      setName(trimmed);
      setEditingName(false);
      setNameMsg("Name updated successfully.");
      router.refresh();
    } catch {
      setNameErr("Failed to update name. Please try again.");
    } finally {
      setSavingName(false);
    }
  };

  // Location handlers
  const startLocationEdit = () => {
    setDraftDistrict(district);
    setDraftUpazila(upazila);
    setLocationErr("");
    setLocationMsg("");
    setEditingLocation(true);
  };

  const cancelLocationEdit = () => {
    if (savingLocation) return;
    setEditingLocation(false);
    setLocationErr("");
  };

  const saveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingLocation) return;
    setLocationMsg("");
    setLocationErr("");

    const hasDistrict = Boolean(draftDistrict);
    const hasUpazila = Boolean(draftUpazila);
    if (hasDistrict !== hasUpazila) {
      setLocationErr(
        "Please select both district and upazila, or clear both."
      );
      return;
    }

    setSavingLocation(true);
    try {
      const res = await fetch("/api/profile/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          district: draftDistrict,
          upazila: draftUpazila,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Failed to update location.");
      }

      setDistrict(draftDistrict);
      setUpazila(draftUpazila);
      setEditingLocation(false);
      setLocationMsg(
        draftDistrict && draftUpazila
          ? "Location updated successfully."
          : "Location cleared."
      );
      router.refresh();
    } catch (e) {
      setLocationErr(
        e instanceof Error
          ? e.message
          : "Failed to update location. Please try again."
      );
    } finally {
      setSavingLocation(false);
    }
  };

  const displayedImage = preview || image;
  const availableUpazilas =
    districts.find((d) => d.name === draftDistrict)?.upazilas ?? [];

  return (
    <div className="space-y-6">
      {/* Unified profile header with single interactive avatar */}
      <section
        aria-label="Profile overview"
        className="rounded-2xl border border-line bg-card p-6"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-line bg-bg">
              {displayedImage ? (
                <img
                  src={displayedImage}
                  alt={name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="size-9 text-muted" aria-hidden />
              )}
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              aria-label="Choose profile image"
              className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border border-line bg-card text-fg shadow hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Camera className="size-4" aria-hidden />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onFileChange}
              disabled={uploading}
              className="hidden"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <h2 className="truncate text-xl font-semibold text-fg">{name}</h2>
              <p className="truncate text-sm text-muted">{email}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                {role}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  emailVerified
                    ? "border-ok/30 bg-ok/10 text-ok"
                    : "border-warn/30 bg-warn/10 text-warn"
                }`}
              >
                {emailVerified ? "Verified" : "Unverified"}
              </span>
              <span className="text-xs text-muted">
                Member since {memberSince}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="rounded-lg border border-line px-3 py-1 text-xs font-medium hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {image ? "Change photo" : "Upload photo"}
              </button>

              {selectedFile && (
                <>
                  <button
                    type="button"
                    onClick={uploadImage}
                    disabled={uploading}
                    className="rounded-lg bg-primary px-3 py-1 text-xs font-medium text-bg hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {uploading ? "Uploading…" : "Save photo"}
                  </button>
                  <button
                    type="button"
                    onClick={cancelUpload}
                    disabled={uploading}
                    className="rounded-lg border border-line px-3 py-1 text-xs font-medium hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </>
              )}

              {image && !selectedFile && !confirmRemove && (
                <button
                  type="button"
                  onClick={() => {
                    setConfirmRemove(true);
                    setImageMsg("");
                    setImageErr("");
                  }}
                  disabled={uploading}
                  className="inline-flex items-center gap-1 rounded-lg border border-danger/40 px-3 py-1 text-xs font-medium text-danger hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                  Remove
                </button>
              )}

              {confirmRemove && (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-danger/30 bg-danger/10 px-2.5 py-1">
                  <span className="text-xs text-danger">Remove photo?</span>
                  <button
                    type="button"
                    onClick={removeImage}
                    disabled={uploading}
                    className="rounded bg-danger px-2 py-0.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {uploading ? "Removing…" : "Confirm"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRemove(false)}
                    disabled={uploading}
                    className="rounded border border-line px-2 py-0.5 text-xs hover:bg-white/5 disabled:opacity-50"
                  >
                    Keep
                  </button>
                </div>
              )}
            </div>

            <p className="text-xs text-muted">JPG, PNG, or WebP. Max 2 MB.</p>

            {imageMsg && (
              <p role="status" className="text-xs text-ok">
                {imageMsg}
              </p>
            )}
            {imageErr && (
              <p role="alert" className="text-xs text-danger">
                {imageErr}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Independent Personal Information & Location cards */}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {/* Name Card */}
        <section
          aria-labelledby="personal-info-heading"
          className="w-full space-y-4 rounded-2xl border border-line bg-card p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <User
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden
              />
              <div>
                <h3 id="personal-info-heading" className="font-semibold">
                  Personal information
                </h3>
                <p className="text-xs text-muted">
                  Update your display name independently of your location.
                </p>
              </div>
            </div>
            {!editingName && (
              <button
                type="button"
                onClick={startNameEdit}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line px-3 py-1 text-xs font-medium hover:bg-white/5"
              >
                <Pencil className="size-3.5" aria-hidden />
                Edit
              </button>
            )}
          </div>

          {!editingName ? (
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted">Full name</p>
                <p className="font-medium text-fg">{name}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Email address</p>
                <p className="text-sm text-muted">{email}</p>
              </div>
              {nameMsg && (
                <p role="status" className="text-sm text-ok">
                  {nameMsg}
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={saveName} className="space-y-3">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1 block text-sm text-muted"
                >
                  Full name
                </label>
                <input
                  id="profile-name"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  disabled={savingName}
                  className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary disabled:opacity-60"
                />
              </div>
              {nameErr && (
                <p role="alert" className="text-sm text-danger">
                  {nameErr}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={savingName}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-sm font-medium text-bg hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Check className="size-4" aria-hidden />
                  {savingName ? "Saving…" : "Save name"}
                </button>
                <button
                  type="button"
                  onClick={cancelNameEdit}
                  disabled={savingName}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line py-2 text-sm font-medium hover:bg-white/5 disabled:opacity-50"
                >
                  <X className="size-4" aria-hidden />
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Location Card */}
        <section
          aria-labelledby="location-heading"
          className="w-full space-y-4 rounded-2xl border border-line bg-card p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <MapPin
                className="mt-0.5 size-4 shrink-0 text-primary"
                aria-hidden
              />
              <div>
                <h3 id="location-heading" className="font-semibold">
                  Location
                </h3>
                <p className="text-xs text-muted">
                  Set your district and upazila for local flood context.
                </p>
              </div>
            </div>
            {!editingLocation && (
              <button
                type="button"
                onClick={startLocationEdit}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line px-3 py-1 text-xs font-medium hover:bg-white/5"
              >
                <Pencil className="size-3.5" aria-hidden />
                Edit
              </button>
            )}
          </div>

          {!editingLocation ? (
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted">District</p>
                <p className="font-medium text-fg">{district || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Upazila</p>
                <p className="font-medium text-fg">{upazila || "—"}</p>
              </div>
              {locationMsg && (
                <p role="status" className="text-sm text-ok">
                  {locationMsg}
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={saveLocation} className="space-y-3">
              <div>
                <label
                  htmlFor="profile-district"
                  className="mb-1 block text-sm text-muted"
                >
                  District
                </label>
                <select
                  id="profile-district"
                  value={draftDistrict}
                  disabled={savingLocation}
                  onChange={(e) => {
                    setDraftDistrict(e.target.value);
                    setDraftUpazila("");
                  }}
                  className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary disabled:opacity-60"
                >
                  <option value="">Select district</option>
                  {districts.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="profile-upazila"
                  className="mb-1 block text-sm text-muted"
                >
                  Upazila
                </label>
                <select
                  id="profile-upazila"
                  value={draftUpazila}
                  disabled={!draftDistrict || savingLocation}
                  onChange={(e) => setDraftUpazila(e.target.value)}
                  className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary disabled:opacity-60"
                >
                  <option value="">Select upazila</option>
                  {availableUpazilas.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              {locationErr && (
                <p role="alert" className="text-sm text-danger">
                  {locationErr}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={savingLocation}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-sm font-medium text-bg hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Check className="size-4" aria-hidden />
                  {savingLocation ? "Saving…" : "Save location"}
                </button>
                <button
                  type="button"
                  onClick={cancelLocationEdit}
                  disabled={savingLocation}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line py-2 text-sm font-medium hover:bg-white/5 disabled:opacity-50"
                >
                  <X className="size-4" aria-hidden />
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
