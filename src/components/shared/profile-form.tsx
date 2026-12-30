"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { districts } from "@/lib/data/locations";

export function ProfileForm({ initialName, initialImage, initialDistrict, initialUpazila }: { initialName: string; initialImage: string | null; initialDistrict: string; initialUpazila: string }) {
  const r = useRouter();
  const [name, setName] = useState(initialName);
  const [image, setImage] = useState(initialImage ?? "");
  const [district, setDistrict] = useState(initialDistrict);
  const [upazila, setUpazila] = useState(initialUpazila);

  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(initialName);
  const [draftDistrict, setDraftDistrict] = useState(initialDistrict);
  const [draftUpazila, setDraftUpazila] = useState(initialUpazila);

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState("");

  const startEdit = () => { setDraftName(name); setDraftDistrict(district); setDraftUpazila(upazila); setEditing(true); setMsg(""); setErr(""); };
  const cancel = () => { setEditing(false); setErr(""); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setErr("");
    const trimmed = draftName.trim();
    if (!trimmed) { setErr("Name is required."); return; }
    if (!draftDistrict || !draftUpazila) { setErr("Please select both district and upazila."); return; }

    setLoading(true);
    try {
      const res = await fetch("/api/profile/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ district: draftDistrict, upazila: draftUpazila }),
      });
      if (!res.ok) throw new Error("Failed to update location");

      await authClient.updateUser({ name: trimmed } as any);
      setName(trimmed);
      setDistrict(draftDistrict);
      setUpazila(draftUpazila);
      setEditing(false);
      setMsg("Profile updated successfully.");
      r.refresh();
    } catch {
      setErr("Failed to update profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    setUploadErr("");
    if (!f) { setSelectedFile(null); setPreview(null); return; }
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) { setUploadErr("Only JPG, PNG, WebP allowed."); return; }
    if (f.size > 2 * 1024 * 1024) { setUploadErr("Image must be under 2 MB."); return; }
    setSelectedFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const upload = async () => {
    if (!selectedFile) return;
    setUploading(true); setUploadErr("");
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      const res = await fetch("/api/profile/image", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Upload failed");
      setImage(data.url);
      setPreview(null);
      setSelectedFile(null);
      if (fileRef.current) fileRef.current.value = "";
      setMsg("Profile image updated.");
      r.refresh();
    } catch (e) {
      setUploadErr(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const remove = async () => {
    setUploading(true); setUploadErr("");
    try {
      const res = await fetch("/api/profile/image", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Delete failed");
      setImage("");
      setMsg("Profile image removed.");
      r.refresh();
    } catch (e) {
      setUploadErr(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setUploading(false);
    }
  };

  const cancelUpload = () => { setSelectedFile(null); setPreview(null); if (fileRef.current) fileRef.current.value = ""; setUploadErr(""); };

  return (
    <div className="max-w-md space-y-4 rounded-2xl border border-line bg-card p-6">
      <h3 className="font-semibold">Personal information</h3>

      <div className="space-y-2">
        <p className="text-xs text-muted">Profile image</p>
        <div className="flex items-center gap-3">
          <div className="h-16 w-16 overflow-hidden rounded-full border border-line bg-bg">
            {(preview || image) ? <img src={preview || image} alt="Profile" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-muted">—</div>}
          </div>
          <div className="flex flex-wrap gap-2">
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={onFileChange} className="hidden" />
            <button type="button" onClick={() => fileRef.current?.click()} className="rounded-lg border border-line px-3 py-1 text-sm hover:bg-white/5">Choose image</button>
            {selectedFile && <button type="button" onClick={upload} disabled={uploading} className="rounded-lg bg-primary px-3 py-1 text-sm text-bg disabled:opacity-50">{uploading ? "Uploading…" : "Upload"}</button>}
            {selectedFile && <button type="button" onClick={cancelUpload} className="rounded-lg border border-line px-3 py-1 text-sm hover:bg-white/5">Cancel</button>}
            {image && !selectedFile && <button type="button" onClick={remove} disabled={uploading} className="rounded-lg border border-danger/40 px-3 py-1 text-sm text-danger hover:bg-danger/10 disabled:opacity-50">Remove</button>}
          </div>
        </div>
        {uploadErr && <p role="alert" className="text-sm text-danger">{uploadErr}</p>}
      </div>

      {!editing ? (
        <>
          <div><p className="text-xs text-muted">Name</p><p className="font-medium">{name}</p></div>
          <div><p className="text-xs text-muted">Location</p><p className="font-medium">{district && upazila ? `${upazila}, ${district}` : "—"}</p></div>
          <button onClick={startEdit} className="rounded-lg border border-line px-3 py-1 text-sm hover:bg-white/5">Edit profile</button>
          {msg && <p className="text-sm text-success">{msg}</p>}
        </>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label htmlFor="name" className="mb-1 block text-sm text-muted">Full name</label>
            <input id="name" value={draftName} onChange={(e) => setDraftName(e.target.value)} className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label htmlFor="district" className="mb-1 block text-sm text-muted">District</label>
            <select id="district" value={draftDistrict} onChange={(e) => { setDraftDistrict(e.target.value); setDraftUpazila(""); }} className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary">
              <option value="">Select district</option>
              {districts.map(d => <option key={d.name} value={d.name}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="upazila" className="mb-1 block text-sm text-muted">Upazila</label>
            <select id="upazila" value={draftUpazila} onChange={(e) => setDraftUpazila(e.target.value)} disabled={!draftDistrict} className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-primary">
              <option value="">Select upazila</option>
              {districts.find(d => d.name === draftDistrict)?.upazilas.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          {err && <p role="alert" className="text-sm text-danger">{err}</p>}
          <div className="flex gap-2">
            <button disabled={loading} className="flex-1 rounded-lg bg-primary py-2 font-medium text-bg disabled:opacity-50">{loading ? "Saving…" : "Save changes"}</button>
            <button type="button" onClick={cancel} className="flex-1 rounded-lg border border-line py-2 font-medium hover:bg-white/5">Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
