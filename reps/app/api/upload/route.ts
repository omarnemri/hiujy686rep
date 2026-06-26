import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { mkdir, writeFile } from "fs/promises";
import { createWriteStream } from "fs";
import { pipeline } from "stream/promises";
import { Readable } from "stream";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    let formData: FormData;
    try {
      formData = await req.formData();
    } catch (e: any) {
      console.error("formData parse error:", e);
      return NextResponse.json(
        { error: `Failed to parse upload: ${e?.message ?? String(e)}` },
        { status: 400 }
      );
    }

    const file = formData.get("file") as File | null;
    const type = (formData.get("type") as string) || "video";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const maxSizeMB = type === "video" ? 500 : 5;
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return NextResponse.json(
        { error: `File too large. Max ${maxSizeMB}MB allowed (received ${(file.size / 1024 / 1024).toFixed(1)}MB)` },
        { status: 400 }
      );
    }

    const allowedVideoTypes = [
      "video/mp4", "video/webm", "video/ogg",
      "video/avi", "video/mov", "video/quicktime",
    ];
    const allowedImageTypes = [
      "image/jpeg", "image/png", "image/webp", "image/gif",
    ];

    if (type === "video" && !allowedVideoTypes.includes(file.type)) {
      return NextResponse.json(
        { error: `Invalid video format: ${file.type}. Allowed: mp4, webm, mov, ogg, avi` },
        { status: 400 }
      );
    }
    if (type === "image" && !allowedImageTypes.includes(file.type)) {
      return NextResponse.json(
        { error: `Invalid image format: ${file.type}. Allowed: jpg, png, webp, gif` },
        { status: 400 }
      );
    }

    const ext = (file.name.split(".").pop() || (type === "video" ? "mp4" : "jpg")).toLowerCase();
    const fileName = `${uuidv4()}.${ext}`;
    const subDir = type === "video" ? "videos" : "images";
    const uploadDir = join(process.cwd(), "public", "uploads", subDir);

    await mkdir(uploadDir, { recursive: true });

    const destPath = join(uploadDir, fileName);

    if (file.size <= 50 * 1024 * 1024) {
      const bytes = await file.arrayBuffer();
      await writeFile(destPath, Buffer.from(bytes));
    } else {
      const webStream = file.stream();
      const nodeStream = Readable.fromWeb(webStream as Parameters<typeof Readable.fromWeb>[0]);
      const writeStream = createWriteStream(destPath);
      await pipeline(nodeStream, writeStream);
    }

    const url = `/uploads/${subDir}/${fileName}`;
    return NextResponse.json({ url, fileName });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: `Upload failed: ${error?.message ?? String(error)}` },
      { status: 500 }
    );
  }
}
