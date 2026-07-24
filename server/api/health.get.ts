import { getDatabaseBinding, DatabaseConfigurationError } from '../utils/database'

export default defineEventHandler(async (event) => {
  try {
    const db = getDatabaseBinding(event)
    await db.prepare('SELECT 1 AS ready').first()

    return {
      ok: true,
      data: {
        status: 'ready',
        database: 'available'
      }
    }
  } catch (error) {
    if (error instanceof DatabaseConfigurationError) {
      setResponseStatus(event, 503)
      return {
        ok: false,
        error: {
          code: error.code,
          message: 'Database binding is not configured.'
        }
      }
    }

    setResponseStatus(event, 503)
    return {
      ok: false,
      error: {
        code: 'DATABASE_NOT_READY',
        message: 'Database readiness check failed.'
      }
    }
  }
})
