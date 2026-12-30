import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { districts } from "@/lib/data/locations";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { district, upazila } = await req.json();

  // If both empty, allowed (clearing location)
  if (!district && !upazila) {
    await auth.api.updateUser({
      headers: await headers(),
      body: { district: "", upazila: "" }
    });
    return NextResponse.json({ success: true });
  }

  // Validation
  const d = districts.find((x) => x.name === district);
  if (!d || !d.upazilas.includes(upazila)) {
    return NextResponse.json({ error: "Invalid location" }, { status: 400 });
  }

  await auth.api.updateUser({
    headers: await headers(),
    body: { district, upazila }
  });

  return NextResponse.json({ success: true });
}
