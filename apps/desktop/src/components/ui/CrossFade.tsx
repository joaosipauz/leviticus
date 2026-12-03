import { type ReactNode } from 'react'

// Cross-fade entre skeleton e conteúdo. Em vez de o skeleton sumir abrupto
// (pisca), as duas camadas se sobrepõem 200ms — skeleton fade-out, conteúdo
// fade-in. Reduced-motion zera a transição via index.css.
//
// height: 100% nas duas camadas é obrigatório: páginas como a Biblioteca usam
// `h-full` + uma lista `overflow-y-auto styled-scroll` própria. Sem altura
// aqui, o `h-full` vira auto, a lista cresce do tamanho do conteúdo (zero de
// scroll) e, por causa do `overscroll-behavior: contain` do .styled-scroll,
// a roda do mouse sobre os itens não rola nada.
export function CrossFade({
  loading,
  skeleton,
  children,
}: {
  loading: boolean
  skeleton: ReactNode
  children: ReactNode
}) {
  return (
    <div data-testid="crossfade" style={{ position: 'relative', height: '100%' }}>
      <div
        aria-hidden={!loading}
        style={{ opacity: loading ? 1 : 0, transition: 'opacity 0.2s ease', pointerEvents: loading ? 'auto' : 'none', position: loading ? 'static' : 'absolute', inset: 0 }}
      >
        {skeleton}
      </div>
      <div style={{ opacity: loading ? 0 : 1, transition: 'opacity 0.2s ease', height: '100%' }}>
        {children}
      </div>
    </div>
  )
}
