export default defineEventHandler((event) => {
  if (process.env.NODE_ENV !== 'production') {
    return
  }

  const url = getRequestURL(event)

  if (url.protocol === 'http:') {
    url.protocol = 'https:'
    return sendRedirect(event, url.toString(), 308)
  }
})
