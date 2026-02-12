import * as grpc from "@grpc/grpc-js"
import * as path from "path"
import * as protoLoader from "@grpc/proto-loader"

const PROTO_PATH =
  process.env.PHOTO_GRPC_PROTO_PATH ||
  path.join(process.cwd(), "lib/grpc/photo_search.proto")

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
})

const proto = grpc.loadPackageDefinition(packageDefinition) as unknown as {
  photo_search: {
    PhotoSearchService: grpc.ServiceClientConstructor
  }
}

function getClient(): grpc.Client {
  const address =
    process.env.PHOTO_GRPC_ADDRESS || "localhost:50051"
  return new proto.photo_search.PhotoSearchService(
    address,
    grpc.credentials.createInsecure()
  )
}

export interface SearchResult {
  id: number
  path: string
  filename: string
  distance: number
  metadata?: string
}

export interface ImagePathRecord {
  id: number
  path: string
  filename: string
}

export async function searchByText(
  query: string,
  limit = 50
): Promise<{ results: SearchResult[]; totalResults: number }> {
  const client = getClient()
  return new Promise((resolve, reject) => {
    client.SearchByText(
      { query, limit },
      (err: Error | null, res: { results: SearchResult[]; total_results: number }) => {
        if (err) {
          reject(err)
          return
        }
        resolve({
          results: res.results || [],
          totalResults: res.total_results ?? 0,
        })
      }
    )
  })
}

export async function listDirectories(): Promise<string[]> {
  const client = getClient()
  return new Promise((resolve, reject) => {
    client.ListDirectories(
      {},
      (err: Error | null, res: { directories: string[] }) => {
        if (err) {
          reject(err)
          return
        }
        resolve(res.directories || [])
      }
    )
  })
}

export async function getImagePaths(
  options: { pathPrefix?: string; startId?: number; limit?: number }
): Promise<ImagePathRecord[]> {
  const client = getClient()
  const { pathPrefix = "", startId = 0, limit = 1000 } = options
  return new Promise((resolve, reject) => {
    client.GetImagePaths(
      {
        path_prefix: pathPrefix,
        start_id: startId,
        limit,
      },
      (err: Error | null, res: { records: ImagePathRecord[] }) => {
        if (err) {
          reject(err)
          return
        }
        resolve(res.records || [])
      }
    )
  })
}
