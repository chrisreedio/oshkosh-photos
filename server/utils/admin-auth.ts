import type { H3Event } from 'h3'
import {
  createRemoteJWKSet,
  jwtVerify,
  type JWTVerifyGetKey
} from 'jose'

interface AccessEnvironment {
  ACCESS_AUD?: string
  ACCESS_TEAM_DOMAIN?: string
}

export interface AccessConfiguration {
  audience: string
  teamDomain: string
}

export interface AdminIdentity {
  email: string
  subject: string
}

export class AccessConfigurationError extends Error {
  readonly code = 'ACCESS_CONFIGURATION_UNAVAILABLE'

  constructor() {
    super('Cloudflare Access is not configured for this deployment.')
    this.name = 'AccessConfigurationError'
  }
}

const remoteKeySets = new Map<string, JWTVerifyGetKey>()

export function isLocalAdminBypassAllowed(nodeEnv = process.env.NODE_ENV): boolean {
  return nodeEnv === 'development'
}

export function getAccessConfiguration(event: H3Event): AccessConfiguration {
  const cloudflare = event.context.cloudflare as { env?: AccessEnvironment } | undefined
  const audience = cloudflare?.env?.ACCESS_AUD?.trim()
  const configuredDomain = cloudflare?.env?.ACCESS_TEAM_DOMAIN?.trim()

  if (!audience || !configuredDomain) {
    throw new AccessConfigurationError()
  }

  const teamDomain = configuredDomain.replace(/\/+$/, '')

  try {
    const url = new URL(teamDomain)

    if (url.protocol !== 'https:' || url.pathname !== '/') {
      throw new AccessConfigurationError()
    }
  } catch {
    throw new AccessConfigurationError()
  }

  return { audience, teamDomain }
}

function getRemoteKeySet(teamDomain: string): JWTVerifyGetKey {
  const existing = remoteKeySets.get(teamDomain)

  if (existing) {
    return existing
  }

  const keySet = createRemoteJWKSet(new URL(`${teamDomain}/cdn-cgi/access/certs`))
  remoteKeySets.set(teamDomain, keySet)
  return keySet
}

export async function verifyAccessJwt(
  token: string,
  configuration: AccessConfiguration,
  keySet: JWTVerifyGetKey = getRemoteKeySet(configuration.teamDomain)
): Promise<AdminIdentity> {
  const { payload } = await jwtVerify(token, keySet, {
    algorithms: ['RS256'],
    audience: configuration.audience,
    issuer: configuration.teamDomain
  })

  if (typeof payload.email !== 'string' || !payload.email || typeof payload.sub !== 'string') {
    throw new Error('Cloudflare Access token is missing required identity claims.')
  }

  return {
    email: payload.email,
    subject: payload.sub
  }
}
