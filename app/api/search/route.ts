import { NextResponse } from "next/server"
import { searchByText } from "@/lib/grpc/client"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const query = typeof body.query === "string" ? body.query.trim() : ""
    const limit = typeof body.limit === "number" ? body.limit : 50
    if (!query) {
      return NextResponse.json(
        { error: "query is required" },
        { status: 400 }
      )
    }
    const { results, totalResults } = await searchByText(query, limit)
    return NextResponse.json({
      results: results.map((r) => ({
        id: String(r.id),
        path: r.path,
        filename: r.filename,
        distance: r.distance,
        metadata: r.metadata,
      })),
      totalResults,
    })
  } catch (err) {
    console.error("Search API error:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Search failed" },
      { status: 502 }
    )
  }
}
