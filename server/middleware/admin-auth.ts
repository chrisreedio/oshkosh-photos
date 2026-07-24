import { isLocalAdminBypassAllowed } from '../utils/admin-auth'

export default defineEventHandler((event) => {
  const path = getRequestURL(event).pathname
  const isAdminPath = path === '/admin'
    || path.startsWith('/admin/')
    || path === '/api/admin'
    || path.startsWith('/api/admin/')

  if (!isAdminPath || isLocalAdminBypassAllowed()) {
    return
  }

  throw createError({
    statusCode: 403,
    statusMessage: 'Admin access unavailable',
    message: 'Cloudflare Access JWT validation must be configured before production admin access is enabled.'
  })
})
