import { createVercelStack } from './vercel'
import { createAuth0Stack } from './auth0'

const { outputs: vercelOutputs } = createVercelStack()
const { outputs: auth0Outputs } = createAuth0Stack()

export const vercelTeamId = vercelOutputs.vercelTeamId
export const vercelTeamSlug = vercelOutputs.vercelTeamSlug
export const vercelProjectId = vercelOutputs.vercelProjectId
export const vercelProjectName = vercelOutputs.vercelProjectName
export const projectId = vercelOutputs.projectId
export const projectName = vercelOutputs.projectName
export const primaryDomain = vercelOutputs.primaryDomain
export const redirectApexDomain = vercelOutputs.redirectApexDomain

export const auth0Domain = auth0Outputs.auth0Domain
export const auth0ClientId = auth0Outputs.auth0ClientId
export const auth0Audience = auth0Outputs.auth0Audience
export const auth0ResourceServerId = auth0Outputs.auth0ResourceServerId
