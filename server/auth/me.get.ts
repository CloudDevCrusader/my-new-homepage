import type { H3Event } from 'h3'
import { defineEventHandler, setResponseHeader } from 'h3'
import { readAuthSession } from '../utils/authSession'

export default defineEventHandler((event: H3Event) => {
  setResponseHeader(event, 'Cache-Control', 'no-store')
  const session = readAuthSession(event)

  if (!session)
    return { authenticated: false, user: null }

  return {
    authenticated: true,
    user: {
      name: session.name,
      ...(session.picture ? { picture: session.picture } : {}),
    },
  }
})
