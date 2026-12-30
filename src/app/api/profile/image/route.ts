import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getCloudinary, buildPublicId } from "@/lib/cloudinary";
import { auth } from "@/lib/auth";
import { fileTypeFromBuffer } from "file-type";

export const runtime = "nodejs";

const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX = 2 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ success: false, message: "No file provided" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ success: false, message: "Image exceeds 2 MB" }, { status: 400 });

  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = await fileTypeFromBuffer(buffer);
  if (!detected || !ALLOWED_MIME.includes(detected.mime)) {
    return NextResponse.json({ success: false, message: "Unsupported or invalid image content" }, { status: 400 });
  }
  if (file.type && file.type !== detected.mime) {
    return NextResponse.json({ success: false, message: "MIME type mismatch" }, { status: 400 });
  }

  try {
    const cloudinary = getCloudinary();
    const dataUri = `data:${detected.mime};base64,${buffer.toString("base64")}`;
    const result = await cloudinary.uploader.upload(dataUri, {
      public_id: buildPublicId(s.id),
      overwrite: true,
      resource_type: "image",
    });

    await auth.api.updateUser({ headers: req.headers, body: { image: result.secure_url } });

    return NextResponse.json({ success: true, url: result.secure_url });
  } catch (e) {
    console.error("[Profile Image Upload] Error:", e instanceof Error ? e.message : e);
    return NextResponse.json({ success: false, message: "Upload failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const s = await getSession();
  if (!s) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

  try {
    await auth.api.updateUser({ headers: req.headers, body: { image: null } });
  } catch (e) {
    console.error("[Profile Image Delete] DB update failed:", e instanceof Error ? e.message : e);
    return NextResponse.json({ success: false, message: "Failed to update profile" }, { status: 500 });
  }

  try {
    const cloudinary = getCloudinary();
    await cloudinary.uploader.destroy(buildPublicId(s.id), { resource_type: "image" });
  } catch (e) {
    console.error("[Profile Image Delete] Cloudinary cleanup failed:", e instanceof Error ? e.message : e);
  }

  return NextResponse.json({ success: true });
}
