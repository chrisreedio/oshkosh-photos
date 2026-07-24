import { drizzle } from 'drizzle-orm/d1'
import type { D1Database } from '@cloudflare/workers-types'
import type { H3Event } from 'h3'
import * as schema from '../database/schema'

export class DatabaseConfigurationError extends Error {
  readonly code = 'DATABASE_BINDING_UNAVAILABLE'

  constructor() {
    super('The DB binding is unavailable. Run Nuxt through the local Cloudflare binding proxy.')
    this.name = 'DatabaseConfigurationError'
  }
}

export function getDatabaseBinding(event: H3Event): D1Database {
  const cloudflare = event.context.cloudflare as { env?: { DB?: D1Database } } | undefined
  const binding = cloudflare?.env?.DB

  if (!binding) {
    throw new DatabaseConfigurationError()
  }

  return binding
}

export function useDatabase(event: H3Event) {
  return drizzle(getDatabaseBinding(event), { schema })
}
