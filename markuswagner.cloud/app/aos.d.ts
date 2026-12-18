declare module 'aos' {
  interface AOSOptions {
    once?: boolean
    duration?: number
    offset?: number
    easing?: string
    [key: string]: unknown
  }

  const AOS: {
    init(options?: AOSOptions): void
    refresh(): void
    refreshHard(): void
  }

  export default AOS
}
