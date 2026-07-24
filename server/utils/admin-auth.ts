export function isLocalAdminBypassAllowed(nodeEnv = process.env.NODE_ENV): boolean {
  return nodeEnv === 'development'
}
