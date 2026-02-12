import { NextResponse } from "next/server"
import { getImagePaths } from "@/lib/grpc/client"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const pathPrefix = searchParams.get("path_prefix") ?? ""
    const limitParam = searchParams.get("limit")
    const limit = limitParam ? Math.min(parseInt(limitParam, 10) || 1000, 5000) : 1000
    const records = await getImagePaths({ pathPrefix, limit })
    return NextResponse.json({
      records: records.map((r) => ({
        id: String(r.id),
        path: r.path,
        filename: r.filename,
      })),
    })
  } catch (err) {
    console.error("Images API error:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to get images" },
      { status: 502 }
    )
  }
}
