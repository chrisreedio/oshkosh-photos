import { and, asc, count, eq } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { toPublicAlbum } from '#shared/utils/album'
import { albums, photos } from '../database/schema'
import { useDatabase } from '../utils/database'

export async function listPublishedAlbums(event: H3Event) {
  const db = useDatabase(event)
  const rows = await db
    .select({
      slug: albums.slug,
      title: albums.title,
      description: albums.description,
      location: albums.location,
      timezone: albums.timezone,
      startsOn: albums.startsOn,
      endsOn: albums.endsOn,
      status: albums.status,
      publishedAt: albums.publishedAt,
      photoCount: count(photos.id)
    })
    .from(albums)
    .leftJoin(photos, and(eq(photos.albumId, albums.id), eq(photos.status, 'published')))
    .where(eq(albums.status, 'published'))
    .groupBy(albums.id)
    .orderBy(asc(albums.startsOn))

  return rows.map(toPublicAlbum)
}

export async function findPublishedAlbum(event: H3Event, slug: string) {
  const albums = await listPublishedAlbums(event)
  return albums.find(album => album.slug === slug) ?? null
}
