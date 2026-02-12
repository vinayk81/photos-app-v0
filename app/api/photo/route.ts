import { NextRequest, NextResponse } from "next/server"
import * as fs from "fs"
import * as path from "path"

const PHOTOS_FILES_ROOT = process.env.PHOTOS_FILES_ROOT || ""

function safePath(encodedPath: string): string | null {
  try {
    const raw = decodeURIComponent(encodedPath)
    if (!raw || raw.includes("\0")) return null
    const resolved = path.resolve(raw)
    if (PHOTOS_FILES_ROOT) {
      const root = path.resolve(PHOTOS_FILES_ROOT)
      if (!resolved.startsWith(root)) return null
    }
    return resolved
  } catch {
    return null
  }
}

export async function GET(request: NextRequest) {
  const pathParam = request.nextUrl.searchParams.get("path")
  if (!pathParam) {
    return NextResponse.json({ error: "path is required" }, { status: 400 })
  }
  const filePath = safePath(pathParam)
  if (!filePath) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 })
  }
  try {
    const stat = await fs.promises.stat(filePath)
    if (!stat.isFile()) {
      return NextResponse.json({ error: "Not a file" }, { status: 404 })
    }
    const stream = fs.createReadStream(filePath)
    const ext = path.extname(filePath).toLowerCase()
    const contentType =
      ext === ".png"
        ? "image/png"
        : ext === ".gif"
          ? "image/gif"
          : ext === ".webp"
            ? "image/webp"
            : "image/jpeg"
    return new NextResponse(stream, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=3600",
      },
    })
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    console.error("Photo serve error:", err)
    return NextResponse.json({ error: "Failed to serve file" }, { status: 500 })
  }
}
