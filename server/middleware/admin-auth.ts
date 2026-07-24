import {
  getAccessConfiguration,
  isLocalAdminBypassAllowed,
  verifyAccessJwt
} from '../utils/admin-auth'

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname
  const isAdminPath = path === '/admin'
    || path.startsWith('/admin/')
    || path === '/api/admin'
    || path.startsWith('/api/admin/')

  if (!isAdminPath || isLocalAdminBypassAllowed()) {
    return
  }

  try {
    const token = getHeader(event, 'cf-access-jwt-assertion')

    if (!token) {
      throw new Error('Cloudflare Access token is unavailable.')
    }

    event.context.admin = await verifyAccessJwt(token, getAccessConfiguration(event))
  } catch {
    throw createError({
      statusCode: 403,
      statusMessage: 'Admin access denied',
      message: 'A valid Cloudflare Access session is required.'
    })
  }
})
