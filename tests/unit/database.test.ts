import { describe, expect, it } from 'vitest'
import type { H3Event } from 'h3'
import { DatabaseConfigurationError, getDatabaseBinding } from '../../server/utils/database'
import { isLocalAdminBypassAllowed } from '../../server/utils/admin-auth'

describe('database binding', () => {
  it('produces a controlled configuration error when DB is missing', () => {
    const event = { context: {} } as H3Event

    expect(() => getDatabaseBinding(event)).toThrow(DatabaseConfigurationError)
    expect(() => getDatabaseBinding(event)).toThrow('DB binding is unavailable')
  })
})

describe('admin fail-closed policy', () => {
  it('allows bypass only in development', () => {
    expect(isLocalAdminBypassAllowed('development')).toBe(true)
    expect(isLocalAdminBypassAllowed('production')).toBe(false)
    expect(isLocalAdminBypassAllowed('test')).toBe(false)
  })
})
