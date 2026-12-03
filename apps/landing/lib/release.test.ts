import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { getLatestRelease } from './release'

const MAC = 'https://cdn.test/v1/Leviticus_1_aarch64.dmg'
const WIN = 'https://cdn.test/v1/Leviticus_1_x64-setup.exe'
const MB = 1024 * 1024

type Feed = { version?: string; platforms?: Record<string, { url: string }> }

// Stub de fetch: GET no feed devolve `feed`; HEAD num asset devolve 200 com
// Content-Length se a URL estiver em `live`, senão 404.
function stubFetch(feed: Feed | null, live: Record<string, number>) {
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: { method?: string }) => {
    if (init?.method === 'HEAD') {
      const bytes = live[url]
      return bytes
        ? new Response(null, { status: 200, headers: { 'content-length': String(bytes) } })
        : new Response(null, { status: 404 })
    }
    return feed
      ? new Response(JSON.stringify(feed), { status: 200 })
      : new Response('down', { status: 503 })
  }))
}

describe('getLatestRelease', () => {
  beforeEach(() => { vi.unstubAllGlobals() })
  afterEach(() => { vi.unstubAllGlobals() })

  it('libera as duas plataformas quando ambas respondem', async () => {
    stubFetch(
      { version: '1.0.0', platforms: { 'darwin-aarch64': { url: MAC }, 'windows-x86_64': { url: WIN } } },
      { [MAC]: 20 * MB, [WIN]: 7 * MB },
    )
    expect(await getLatestRelease()).toEqual({
      version: '1.0.0', macUrl: MAC, macSizeMB: 20, winUrl: WIN, winSizeMB: 7,
    })
  })

  it('libera só o Windows quando o feed não tem macOS', async () => {
    stubFetch({ version: '1.0.0', platforms: { 'windows-x86_64': { url: WIN } } }, { [WIN]: 7 * MB })
    expect(await getLatestRelease()).toEqual({
      version: '1.0.0', macUrl: null, macSizeMB: null, winUrl: WIN, winSizeMB: 7,
    })
  })

  it('desliga a plataforma cujo asset não responde 200', async () => {
    stubFetch(
      { version: '1.0.0', platforms: { 'darwin-aarch64': { url: MAC }, 'windows-x86_64': { url: WIN } } },
      { [WIN]: 7 * MB },
    )
    const r = await getLatestRelease()
    expect(r?.macUrl).toBeNull()
    expect(r?.winUrl).toBe(WIN)
  })

  it('volta null quando nenhuma plataforma está disponível', async () => {
    stubFetch({ version: '1.0.0', platforms: { 'darwin-aarch64': { url: MAC } } }, {})
    expect(await getLatestRelease()).toBeNull()
  })

  it('volta null quando o feed está fora do ar', async () => {
    stubFetch(null, {})
    expect(await getLatestRelease()).toBeNull()
  })
})
