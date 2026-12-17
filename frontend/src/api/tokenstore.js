let accessToken = null

export const setAccessToken = (token) => {
  accessToken = token
}

export const getAccessToken = () => {
  return accessToken
}

export const getAccessTokenSubject = (token) => {
  const payload = token?.split('.')[1]
  if (!payload) throw new Error('Access token payload is missing')

  const base64 = payload
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(payload.length / 4) * 4, '=')

  let claims
  try {
    const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0))
    claims = JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    throw new Error('Access token payload is invalid')
  }

  if (typeof claims?.sub !== 'string' || !claims.sub) {
    throw new Error('Access token subject is missing')
  }

  return claims.sub
}

export const clearAccessToken = () => {
  accessToken = null
}