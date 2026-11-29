import { storeFile } from "@/lib/storage";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("photo") as File | null;

    if (!file) return NextResponse.json({ error: "No photo" }, { status: 400 });
    if (!file.type.startsWith("image/")) return NextResponse.json({ error: "Must be an image" }, { status: 400 });
    if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Max 10 MB" }, { status: 400 });

    const ext = (file.name.split(".").pop()?.toLowerCase() ?? "jpg").replace(/[^a-z0-9]/g, "") || "jpg";
    const filename = `quote-photos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const url = await storeFile(filename, file, file.type);

    return NextResponse.json({ url });
  } catch (err) {
    console.error("Photo upload error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
