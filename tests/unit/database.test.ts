import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose'
import { describe, expect, it } from 'vitest'
import type { H3Event } from 'h3'
import { DatabaseConfigurationError, getDatabaseBinding } from '../../server/utils/database'
import {
  AccessConfigurationError,
  getAccessConfiguration,
  isLocalAdminBypassAllowed,
  verifyAccessJwt
} from '../../server/utils/admin-auth'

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

  it('produces a controlled error when Access configuration is missing', () => {
    const event = { context: {} } as H3Event

    expect(() => getAccessConfiguration(event)).toThrow(AccessConfigurationError)
    expect(() => getAccessConfiguration(event)).toThrow('Cloudflare Access is not configured')
  })

  it('accepts only a correctly signed token for the configured issuer and audience', async () => {
    const teamDomain = 'https://oshkosh-gallery.cloudflareaccess.com'
    const audience = 'oshkosh-gallery-admin'
    const { privateKey, publicKey } = await generateKeyPair('RS256')
    const publicJwk = await exportJWK(publicKey)
    const keySet = createLocalJWKSet({
      keys: [{ ...publicJwk, alg: 'RS256', kid: 'test-key', use: 'sig' }]
    })
    const token = await new SignJWT({ email: 'private-admin@example.test' })
      .setProtectedHeader({ alg: 'RS256', kid: 'test-key' })
      .setIssuer(teamDomain)
      .setAudience(audience)
      .setSubject('admin-subject')
      .setIssuedAt()
      .setExpirationTime('5m')
      .sign(privateKey)

    await expect(verifyAccessJwt(token, { audience, teamDomain }, keySet)).resolves.toEqual({
      email: 'private-admin@example.test',
      subject: 'admin-subject'
    })
    await expect(verifyAccessJwt(token, { audience: 'wrong-audience', teamDomain }, keySet)).rejects.toThrow()
  })
})
