import type { IncomingMessage } from 'node:http'
import { OAuth2Server, type MutableToken } from 'oauth2-mock-server'

export interface Identity {
  email: string
  name: string
  emailVerified: boolean
  nonceOverride?: string
  verifiedEmailClaimOnly?: boolean
}

export interface OidcProvider {
  issuer: string
  identity: Identity
  authorizeRequests: URLSearchParams[]
  stop: () => Promise<void>
}

export async function startOidcProvider(port = 0): Promise<OidcProvider> {
  const server = new OAuth2Server()
  await server.issuer.keys.generate('RS256')
  await server.start(port, 'localhost')
  const provider: OidcProvider = {
    issuer: server.issuer.url ?? '',
    identity: { email: 'ann@acme.test', name: 'Ann Example', emailVerified: true },
    authorizeRequests: [],
    stop: () => server.stop()
  }
  server.service.on('beforeAuthorizeRedirect', (_response: unknown, request: IncomingMessage) => {
    provider.authorizeRequests.push(new URL(String(request.url), provider.issuer).searchParams)
  })
  server.service.on('beforeTokenSigning', (token: MutableToken) => {
    token.payload.sub = provider.identity.email
    token.payload.email = provider.identity.email
    token.payload.name = provider.identity.name
    if (provider.identity.verifiedEmailClaimOnly) {
      delete token.payload.email_verified
      if (provider.identity.emailVerified) {
        token.payload.verified_primary_email = [provider.identity.email]
      }
    } else {
      token.payload.email_verified = provider.identity.emailVerified
    }
    if (provider.identity.nonceOverride) token.payload.nonce = provider.identity.nonceOverride
  })
  return provider
}
