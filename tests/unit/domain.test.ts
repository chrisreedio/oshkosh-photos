import { describe, expect, it } from 'vitest'
import {
  albumStatusSchema,
  photoStatusSchema,
  publicAlbumSchema,
  tagCategorySchema,
  uploadBatchStatusSchema
} from '../../shared/schemas/domain'
import { formatAlbumDateRange, toPublicAlbum } from '../../shared/utils/album'

describe('domain schemas', () => {
  it('accepts every documented status value', () => {
    expect(albumStatusSchema.options).toEqual(['draft', 'published', 'archived'])
    expect(photoStatusSchema.options).toEqual(['uploading', 'processing', 'ready', 'published', 'failed', 'hidden'])
    expect(uploadBatchStatusSchema.options).toEqual(['pending', 'uploading', 'review', 'completed', 'failed', 'cancelled'])
    expect(tagCategorySchema.options).toEqual(['aircraft', 'activity', 'team', 'people', 'location', 'other'])
  })

  it('rejects invalid dates and statuses', () => {
    expect(publicAlbumSchema.safeParse({
      slug: 'airventure',
      title: 'AirVenture',
      description: null,
      location: null,
      timezone: 'America/Chicago',
      startsOn: '07/20/2026',
      endsOn: '2026-07-26',
      status: 'draft',
      publishedAt: null,
      photoCount: 0
    }).success).toBe(false)
  })
})

describe('public album serialization', () => {
  const row = {
    id: '01J00000000000000000000001',
    slug: 'oshkosh-airventure-2026',
    title: 'EAA AirVenture Oshkosh 2026',
    description: 'Aviation',
    location: 'Oshkosh, Wisconsin',
    timezone: 'America/Chicago',
    startsOn: '2026-07-20',
    endsOn: '2026-07-26',
    coverPhotoId: null,
    status: 'published',
    publishedAt: '2026-07-20T05:00:00.000Z',
    createdAt: '2026-07-20T05:00:00.000Z',
    updatedAt: '2026-07-20T05:00:00.000Z',
    photoCount: 0,
    cameraSerial: 'private'
  }

  it('preserves local event dates without timezone shifting', () => {
    const dto = toPublicAlbum(row)
    expect(dto.startsOn).toBe('2026-07-20')
    expect(dto.endsOn).toBe('2026-07-26')
    expect(dto.timezone).toBe('America/Chicago')
    expect(formatAlbumDateRange(dto.startsOn, dto.endsOn)).toBe('July 20–26, 2026')
  })

  it('omits internal and private fields', () => {
    const dto = toPublicAlbum(row)
    expect(dto).not.toHaveProperty('id')
    expect(dto).not.toHaveProperty('coverPhotoId')
    expect(dto).not.toHaveProperty('createdAt')
    expect(dto).not.toHaveProperty('updatedAt')
    expect(dto).not.toHaveProperty('cameraSerial')
  })
})
