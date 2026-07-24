import { findPublishedAlbum } from '../../../services/albums'
import { success } from '../../../utils/api'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  const album = slug ? await findPublishedAlbum(event, slug) : null

  if (!album) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Album not found',
      data: {
        code: 'ALBUM_NOT_FOUND'
      }
    })
  }

  return success(album)
})
