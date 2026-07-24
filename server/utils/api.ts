import type { ApiResponse } from '#shared/schemas/domain'

export function success<T>(data: T): ApiResponse<T> {
  return { ok: true, data }
}
