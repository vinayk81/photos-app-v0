export interface Photo {
  id: string
  filename: string
  url: string
  album: string
}

export interface Album {
  name: string
  photos: Photo[]
}

export const albums: Album[] = [
  {
    name: "Nature",
    photos: [
      {
        id: "n1",
        filename: "Mountain Sunrise",
        url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80",
        album: "Nature",
      },
      {
        id: "n2",
        filename: "Ocean Waves",
        url: "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=800&q=80",
        album: "Nature",
      },
      {
        id: "n3",
        filename: "Autumn Forest",
        url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
        album: "Nature",
      },
      {
        id: "n4",
        filename: "Desert Dunes",
        url: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=800&q=80",
        album: "Nature",
      },
      {
        id: "n5",
        filename: "Northern Lights",
        url: "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?w=800&q=80",
        album: "Nature",
      },
    ],
  },
  {
    name: "Architecture",
    photos: [
      {
        id: "a1",
        filename: "Modern Building",
        url: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80",
        album: "Architecture",
      },
      {
        id: "a2",
        filename: "Bridge at Night",
        url: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80",
        album: "Architecture",
      },
      {
        id: "a3",
        filename: "Glass Facade",
        url: "https://images.unsplash.com/photo-1448630360428-65456885c650?w=800&q=80",
        album: "Architecture",
      },
      {
        id: "a4",
        filename: "Old Cathedral",
        url: "https://images.unsplash.com/photo-1520355009964-3b24e5b6c9e0?w=800&q=80",
        album: "Architecture",
      },
      {
        id: "a5",
        filename: "City Skyline",
        url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800&q=80",
        album: "Architecture",
      },
    ],
  },
  {
    name: "Travel",
    photos: [
      {
        id: "t1",
        filename: "Santorini Sunset",
        url: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80",
        album: "Travel",
      },
      {
        id: "t2",
        filename: "Tokyo Streets",
        url: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
        album: "Travel",
      },
      {
        id: "t3",
        filename: "Machu Picchu",
        url: "https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800&q=80",
        album: "Travel",
      },
      {
        id: "t4",
        filename: "Parisian Cafe",
        url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80",
        album: "Travel",
      },
    ],
  },
]

export function getAllPhotos(): Photo[] {
  return albums.flatMap((album) => album.photos)
}
