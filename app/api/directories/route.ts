import { NextResponse } from "next/server"
import { listDirectories } from "@/lib/grpc/client"

export async function GET() {
  try {
    const directories = await listDirectories()
    return NextResponse.json({ directories })
  } catch (err) {
    console.error("Directories API error:", err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to list directories" },
      { status: 502 }
    )
  }
}
