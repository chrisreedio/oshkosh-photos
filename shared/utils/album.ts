import type { PublicAlbum } from '../schemas/domain'

type PublicAlbumSource = {
  slug: string
  title: string
  description: string | null
  location: string | null
  timezone: string
  startsOn: string
  endsOn: string
  status: string
  publishedAt: string | null
  photoCount?: number
}

export function toPublicAlbum(source: PublicAlbumSource): PublicAlbum {
  if (source.status !== 'published') {
    throw new Error('Only published albums can be serialized publicly')
  }

  return {
    slug: source.slug,
    title: source.title,
    description: source.description,
    location: source.location,
    timezone: source.timezone,
    startsOn: source.startsOn,
    endsOn: source.endsOn,
    status: 'published',
    publishedAt: source.publishedAt,
    photoCount: source.photoCount ?? 0
  }
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC'
})

export function formatAlbumDateRange(startsOn: string, endsOn: string): string {
  const start = new Date(`${startsOn}T00:00:00.000Z`)
  const end = new Date(`${endsOn}T00:00:00.000Z`)

  if (start.getUTCFullYear() === end.getUTCFullYear() && start.getUTCMonth() === end.getUTCMonth()) {
    return `${dateFormatter.format(start)}–${end.getUTCDate()}, ${end.getUTCFullYear()}`
  }

  return `${dateFormatter.format(start)}–${dateFormatter.format(end)}, ${end.getUTCFullYear()}`
}
