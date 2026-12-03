import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { CrossFade } from './CrossFade.js'

describe('CrossFade', () => {
  it('mostra skeleton quando loading', () => {
    render(<CrossFade loading skeleton={<div>SK</div>}><div>CT</div></CrossFade>)
    expect(screen.getByText('SK')).toBeInTheDocument()
  })
  it('mostra conteúdo quando não loading', () => {
    render(<CrossFade loading={false} skeleton={<div>SK</div>}><div>CT</div></CrossFade>)
    expect(screen.getByText('CT')).toBeInTheDocument()
  })
  // Regressão: sem altura, a lista da Biblioteca (h-full + overflow-y-auto)
  // perde o limite de altura e a roda do mouse sobre as músicas não rola.
  it('repassa altura cheia pro conteúdo', () => {
    render(<CrossFade loading={false} skeleton={<div>SK</div>}><div>CT</div></CrossFade>)
    expect(screen.getByTestId('crossfade')).toHaveStyle({ height: '100%' })
    expect(screen.getByText('CT').parentElement).toHaveStyle({ height: '100%' })
  })
})
