import { z } from 'zod'

export const albumStatusSchema = z.enum(['draft', 'published', 'archived'])
export const photoStatusSchema = z.enum(['uploading', 'processing', 'ready', 'published', 'failed', 'hidden'])
export const uploadBatchStatusSchema = z.enum(['pending', 'uploading', 'review', 'completed', 'failed', 'cancelled'])
export const tagCategorySchema = z.enum(['aircraft', 'activity', 'team', 'people', 'location', 'other'])
export const tagSourceSchema = z.enum(['embedded', 'manual', 'suggested'])

export const isoUtcTimestampSchema = z.iso.datetime({ offset: false })
export const localDateSchema = z.iso.date()

export const publicTagSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  category: tagCategorySchema
})

export const publicPhotographerSchema = z.object({
  slug: z.string().min(1),
  displayName: z.string().min(1),
  bio: z.string().nullable(),
  websiteUrl: z.url().nullable()
})

export const publicAlbumSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().nullable(),
  location: z.string().nullable(),
  timezone: z.string().min(1),
  startsOn: localDateSchema,
  endsOn: localDateSchema,
  status: z.literal('published'),
  publishedAt: isoUtcTimestampSchema.nullable(),
  photoCount: z.number().int().nonnegative()
})

export const apiErrorSchema = z.object({
  code: z.string(),
  message: z.string()
})

export const apiResponseSchema = <T extends z.ZodType>(data: T) => z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true), data }),
  z.object({ ok: z.literal(false), error: apiErrorSchema })
])

export type AlbumStatus = z.infer<typeof albumStatusSchema>
export type PhotoStatus = z.infer<typeof photoStatusSchema>
export type UploadBatchStatus = z.infer<typeof uploadBatchStatusSchema>
export type TagCategory = z.infer<typeof tagCategorySchema>
export type PublicAlbum = z.infer<typeof publicAlbumSchema>
export type PublicTag = z.infer<typeof publicTagSchema>
export type PublicPhotographer = z.infer<typeof publicPhotographerSchema>
export type ApiResponse<T> = { ok: true, data: T } | { ok: false, error: z.infer<typeof apiErrorSchema> }
