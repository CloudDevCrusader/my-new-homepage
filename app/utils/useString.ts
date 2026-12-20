export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/** Strip ASCII control characters and whitespace for safe URL scheme checks. */
export function stripControlAndSpace(value: string): string {
  let out = ''
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code > 0x20 && code !== 0x7F)
      out += value[i]
  }
  return out
}
