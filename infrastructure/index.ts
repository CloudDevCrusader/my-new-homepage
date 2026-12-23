import { createVercelStack } from './vercel'

const { outputs } = createVercelStack()

export const vercelTeamId = outputs.vercelTeamId
export const vercelTeamSlug = outputs.vercelTeamSlug
export const vercelProjectId = outputs.vercelProjectId
export const vercelProjectName = outputs.vercelProjectName
export const projectId = outputs.projectId
export const projectName = outputs.projectName
export const primaryDomain = outputs.primaryDomain
export const redirectApexDomain = outputs.redirectApexDomain
