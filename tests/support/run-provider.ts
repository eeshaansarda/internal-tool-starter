import { createServer } from 'node:http'
import { startOidcProvider } from './oidc-provider'

const OIDC_PORT = 4010
const CONTROL_PORT = 4011

const provider = await startOidcProvider(OIDC_PORT)

createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://localhost:${String(CONTROL_PORT)}`)
  provider.identity = {
    email: url.searchParams.get('email') ?? provider.identity.email,
    name: url.searchParams.get('name') ?? provider.identity.name,
    emailVerified: url.searchParams.get('verified') !== 'false'
  }
  response.end(JSON.stringify(provider.identity))
}).listen(CONTROL_PORT)
