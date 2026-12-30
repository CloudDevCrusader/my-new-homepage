import * as pulumi from '@pulumi/pulumi'
import * as auth0 from '@pulumi/auth0'

export interface Auth0StackConfig {
  auth0Domain: string
  auth0ClientId?: string
  auth0ClientSecret?: pulumi.Output<string>
}

export interface Auth0StackResult {
  config: Auth0StackConfig
  client: auth0.Client
  resourceServer: auth0.ResourceServer
  clientGrant: auth0.ClientGrant
  dbConnection: auth0.Connection
  googleConnection: auth0.Connection
  githubConnection: auth0.Connection
  branding: auth0.Branding
  outputs: {
    auth0Domain: string
    auth0ClientId: pulumi.Output<string>
    auth0Audience: pulumi.Output<string>
    auth0ResourceServerId: pulumi.Output<string>
  }
}

export function loadAuth0StackConfig(): Auth0StackConfig {
  const config = new pulumi.Config()
  const auth0Config = new pulumi.Config('auth0')

  return {
    auth0Domain: auth0Config.require('domain'),
    auth0ClientId: config.get('auth0ClientId'),
    auth0ClientSecret: config.getSecret('auth0ClientSecret'),
  }
}

export function createAuth0Stack(
  stackConfig: Auth0StackConfig = loadAuth0StackConfig(),
): Auth0StackResult {
  const { auth0Domain, auth0ClientId, auth0ClientSecret } = stackConfig

  // Auth0 provider configuration
  const providerArgs: auth0.ProviderArgs = {
    domain: auth0Domain,
  }
  if (auth0ClientId) {
    providerArgs.clientId = auth0ClientId
  }
  if (auth0ClientSecret) {
    providerArgs.clientSecret = auth0ClientSecret
  }

  const auth0Provider = new auth0.Provider('auth0-provider', providerArgs)

  // Resource Server (API) for user preferences
  const resourceServer = new auth0.ResourceServer('portfolio-preferences-api', {
    name: 'Portfolio Preferences API',
    identifier: 'https://markuswagner.cloud/api/preferences',
    signingAlg: 'RS256',
    enforcePolicies: false,
    allowOfflineAccess: false,
    tokenLifetime: 7200, // 2 hours
    tokenLifetimeForWeb: 7200,
  }, {
    provider: auth0Provider,
    protect: true,
  })

  // Auth0 Client (Application) for the portfolio site (SPA)
  const client = new auth0.Client('portfolio-spa', {
    name: 'Markus Wagner Portfolio',
    description: 'Portfolio website for Markus Wagner - software and cloud engineer',
    appType: 'spa',
    callbacks: [
      'https://markuswagner.cloud/callback',
      'http://localhost:3000/callback',
    ],
    allowedLogoutUrls: [
      'https://markuswagner.cloud',
      'http://localhost:3000',
    ],
    allowedOrigins: [
      'https://markuswagner.cloud',
      'http://localhost:3000',
    ],
    webOrigins: [
      'https://markuswagner.cloud',
      'http://localhost:3000',
    ],
    grantTypes: [
      'authorization_code',
      'refresh_token',
    ],
    oidcConformant: true,
    logoUri: 'https://markuswagner.cloud/icon.svg',
    clientMetadata: {
      purpose: 'portfolio-website',
      environment: 'production',
    },
  }, {
    provider: auth0Provider,
    protect: true,
  })

  // Grant the SPA client access to the preferences API
  const clientGrant = new auth0.ClientGrant('portfolio-spa-grant', {
    clientId: client.clientId,
    audience: resourceServer.identifier,
    scopes: [
      'read:preferences',
      'update:preferences',
    ],
  }, {
    provider: auth0Provider,
  })

  // Database connection (email/password)
  const dbConnection = new auth0.Connection('portfolio-db', {
    name: 'portfolio-database',
    strategy: 'auth0',
    options: {
      requiresUsername: false,
      passwordPolicy: 'good',
      bruteForceProtection: true,
      disableSignup: false,
      importMode: false,
    },
  }, {
    provider: auth0Provider,
    protect: true,
  })

  // Google social connection
  const googleConnection = new auth0.Connection('portfolio-google', {
    name: 'google-oauth2',
    strategy: 'google-oauth2',
    options: {
      clientId: '', // Will be configured in Auth0 dashboard
      clientSecret: '', // Will be configured in Auth0 dashboard
    },
  }, {
    provider: auth0Provider,
  })

  // GitHub social connection
  const githubConnection = new auth0.Connection('portfolio-github', {
    name: 'github',
    strategy: 'github',
    options: {
      clientId: '', // Will be configured in Auth0 dashboard
      clientSecret: '', // Will be configured in Auth0 dashboard
    },
  }, {
    provider: auth0Provider,
  })

  // Enable connections on the client
  const _dbConnectionClient = new auth0.ConnectionClient('portfolio-db-client', {
    connectionId: dbConnection.id,
    clientId: client.clientId,
  }, {
    provider: auth0Provider,
  })

  const _googleConnectionClient = new auth0.ConnectionClient('portfolio-google-client', {
    connectionId: googleConnection.id,
    clientId: client.clientId,
  }, {
    provider: auth0Provider,
  })

  const _githubConnectionClient = new auth0.ConnectionClient('portfolio-github-client', {
    connectionId: githubConnection.id,
    clientId: client.clientId,
  }, {
    provider: auth0Provider,
  })

  // Branding configuration with custom icon
  const branding = new auth0.Branding('portfolio-branding', {
    logoUrl: 'https://markuswagner.cloud/icon.svg',
    faviconUrl: 'https://markuswagner.cloud/favicon.ico',
    colors: {
      primary: '#6366f1',
      pageBackground: '#0f0f1a',
    },
  }, {
    provider: auth0Provider,
    protect: true,
  })

  return {
    config: stackConfig,
    client,
    resourceServer,
    clientGrant,
    dbConnection,
    googleConnection,
    githubConnection,
    branding,
    outputs: {
      auth0Domain,
      auth0ClientId: client.clientId,
      auth0Audience: resourceServer.identifier,
      auth0ResourceServerId: resourceServer.id,
    },
  }
}
