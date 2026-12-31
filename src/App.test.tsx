import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'
import type { DevotionalManifest } from './types/devotional'

const mockManifest: DevotionalManifest = {
  totalDays: 5,
  days: [
    {
      day: 1,
      htmlPath: '/devocionais/html/dia-001.html',
      audioPath: null,
      htmlFileName: 'dia-01.html',
      audioFileName: null,
    },
    {
      day: 2,
      htmlPath: null,
      audioPath: null,
      htmlFileName: null,
      audioFileName: null,
    },
    {
      day: 3,
      htmlPath: '/devocionais/html/dia-003.html',
      audioPath: '/devocionais/audio/dia-003.mp3',
      htmlFileName: 'dia-03.html',
      audioFileName: 'dia-03.mp3',
    },
    {
      day: 4,
      htmlPath: null,
      audioPath: '/devocionais/audio/dia-004.mp3',
      htmlFileName: null,
      audioFileName: 'dia-04.mp3',
    },
  ],
}

describe('App', () => {
  beforeEach(() => {
    window.location.hash = ''
    window.localStorage.clear()
    window.localStorage.setItem('devocionais:authenticated', 'true')
  })
  it('lists all days including missing ones and shows empty state for missing days', async () => {
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    expect(screen.getByRole('button', { name: /Dia 1\b/i })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Dia 2.*Sem arquivos/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Dia 5.*Sem arquivos/i }),
    ).toBeInTheDocument()

    // Day 1 is selected initially (HTML only)
    expect(screen.getByTitle('Devocional Dia 1')).toBeInTheDocument()

    // Select missing Day 2
    await user.click(screen.getByRole('button', { name: /Dia 2/i }))
    expect(
      screen.getByText('Nenhum arquivo disponível para o Dia 2'),
    ).toBeInTheDocument()
    expect(screen.queryByTitle(/Devocional Dia 2/i)).not.toBeInTheDocument()
  })

  it('renders both audio and HTML when a day has both files', async () => {
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    await user.click(screen.getByRole('button', { name: /^Dia 3\b/i }))

    expect(screen.getByTitle('Devocional Dia 3')).toHaveAttribute(
      'src',
      '/devocionais/html/dia-003.html',
    )
    const audio = document.querySelector('audio')
    expect(audio).toHaveAttribute('src', '/devocionais/audio/dia-003.mp3')
  })

  it('renders audio and missing-HTML notice when a day has audio only', async () => {
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    await user.click(screen.getByRole('button', { name: /^Dia 4\b/i }))

    expect(
      screen.getByText('Texto HTML não disponível para o Dia 4'),
    ).toBeInTheDocument()
    const audio = document.querySelector('audio')
    expect(audio).toHaveAttribute('src', '/devocionais/audio/dia-004.mp3')
  })

  it('filters by pending days', async () => {
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    await user.click(screen.getByRole('button', { name: 'Marcar concluído' }))
    await user.click(screen.getByRole('button', { name: 'Não concluídos' }))
    expect(
      screen.queryByRole('button', { name: /Dia 1\b/i }),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Dia 2/i })).toBeInTheDocument()
  })

  it('navigates between days with Anterior/Próximo and toggles menu from header', async () => {
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    const prevButton = screen.getByRole('button', { name: 'Anterior' })
    const nextButton = screen.getByRole('button', { name: 'Próximo' })

    expect(prevButton).toBeDisabled()
    await user.click(nextButton)
    expect(
      screen.getByRole('heading', { level: 2, name: /Dia 2/i }),
    ).toBeInTheDocument()

    const closeButton = screen.getByRole('button', {
      name: 'Recolher menu',
    })
    expect(closeButton).toHaveAttribute('aria-expanded', 'true')

    await user.click(closeButton)

    const openButton = screen.getByRole('button', { name: 'Abrir menu' })
    expect(openButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(openButton)
    expect(
      screen.getByRole('button', { name: 'Recolher menu' }),
    ).toHaveAttribute('aria-expanded', 'true')
  })

  it('displays weekly calendar with Tue-Mon dates and week audio chips', async () => {
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    expect(
      screen.getByLabelText('Calendário por semanas'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Semana 1' }),
    ).toBeInTheDocument()
    expect(screen.getByText('04/08 – 10/08')).toBeInTheDocument()
    expect(screen.getByText('2 áudios')).toBeInTheDocument()
    expect(screen.getByText('GOD PROVIDER CHURCH')).toBeInTheDocument()

    // Click Day 3 in Semana 1 calendar
    await user.click(screen.getByRole('button', { name: /^Dia 3\b/i }))
    expect(screen.getByTitle('Devocional Dia 3')).toBeInTheDocument()

    // Switch to Lista mode
    await user.click(
      screen.getByRole('button', { name: /alternar para lista/i }),
    )
    expect(
      screen.getByRole('button', { name: /Dia 1 \(04\/08\)/i }),
    ).toBeInTheDocument()
  })

  it('loads day from URL hash and updates hash on navigation', async () => {
    window.location.hash = '#/dia/3'
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    expect(screen.getByTitle('Devocional Dia 3')).toBeInTheDocument()
    expect(document.title).toBe('God Provider Church - Dia 3 (06/08)')

    await user.click(screen.getByRole('button', { name: 'Próximo' }))
    expect(window.location.hash).toBe('#/dia/4')
    expect(document.title).toBe('God Provider Church - Dia 4 (07/08)')
    expect(
      screen.getByText('Texto HTML não disponível para o Dia 4'),
    ).toBeInTheDocument()
  })

  it('scrolls active week and active list item into view on navigation', async () => {
    const scrollIntoViewMock = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoViewMock

    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    expect(scrollIntoViewMock).toHaveBeenCalled()
    scrollIntoViewMock.mockClear()

    await user.click(screen.getByRole('button', { name: 'Próximo' }))
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      block: 'nearest',
      behavior: 'smooth',
    })

    scrollIntoViewMock.mockClear()
    await user.click(
      screen.getByRole('button', { name: /alternar para lista/i }),
    )
    expect(scrollIntoViewMock).toHaveBeenCalledWith({
      block: 'nearest',
      behavior: 'smooth',
    })
  })

  it('marks a devotional as completed and persists in localStorage', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App initialManifest={mockManifest} />)

    const toggleButton = screen.getByRole('button', {
      name: 'Marcar concluído',
    })
    expect(toggleButton).toHaveAttribute('aria-pressed', 'false')

    await user.click(toggleButton)

    expect(
      screen.getByRole('button', { name: 'Concluído' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '1',
    )
    expect(window.localStorage.getItem('devocionais:completed')).toBe('[1]')

    unmount()
    render(<App initialManifest={mockManifest} />)

    expect(
      screen.getByRole('button', { name: 'Concluído' }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('navigates to today devotional when clicking Hoje button in sidebar', async () => {
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    await user.click(screen.getByRole('button', { name: 'Hoje' }))
    expect(
      screen.getByRole('heading', { level: 2, name: /Dia 5/i }),
    ).toBeInTheDocument()
    expect(window.location.hash).toBe('#/dia/5')
  })

  it('persists menu open/closed and view mode preferences in localStorage', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App initialManifest={mockManifest} />)

    await user.click(
      screen.getByRole('button', { name: /alternar para lista/i }),
    )
    await user.click(screen.getByRole('button', { name: 'Recolher menu' }))

    expect(window.localStorage.getItem('devocionais:viewMode')).toBe('list')
    expect(window.localStorage.getItem('devocionais:menuOpen')).toBe('false')

    unmount()
    render(<App initialManifest={mockManifest} />)

    expect(screen.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(
      screen.getByRole('button', { name: /alternar para semanas/i }),
    ).toBeInTheDocument()
  })

  it('shows loading indicator while devotional iframe loads and hides it onLoad', () => {
    render(<App initialManifest={mockManifest} />)

    expect(
      screen.getByRole('status', { name: 'Carregando Dia 1' }),
    ).toBeInTheDocument()

    fireEvent.load(screen.getByTitle('Devocional Dia 1'))

    expect(
      screen.queryByRole('status', { name: 'Carregando Dia 1' }),
    ).not.toBeInTheDocument()
  })

  it('syncs HTML Marcar como lido checkbox bidirectionally with Marcar concluído', async () => {
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    const iframe = screen.getByTitle('Devocional Dia 1') as HTMLIFrameElement
    const doc = document.implementation.createHTMLDocument('Dia 1')
    doc.body.innerHTML =
      '<input type="checkbox" id="read-1" data-reading="d1"><label for="read-1">Marcar como lido</label>'
    Object.defineProperty(iframe, 'contentDocument', {
      value: doc,
      configurable: true,
    })

    fireEvent.load(iframe)

    const checkbox = doc.querySelector<HTMLInputElement>('input[data-reading]')!
    expect(checkbox.checked).toBe(false)

    act(() => {
      checkbox.checked = true
      checkbox.dispatchEvent(new Event('change', { bubbles: true }))
    })
    expect(
      screen.getByRole('button', { name: 'Concluído' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(window.localStorage.getItem('devocionais:completed')).toBe('[1]')

    await user.click(screen.getByRole('button', { name: 'Concluído' }))
    expect(checkbox.checked).toBe(false)
    expect(window.localStorage.getItem('devocionais:completed')).toBe('[]')
  })

  it('toggles dark mode, persists preference, and styles the devotional iframe', async () => {
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    const iframe = screen.getByTitle('Devocional Dia 1') as HTMLIFrameElement
    const doc = document.implementation.createHTMLDocument('Dia 1')
    Object.defineProperty(iframe, 'contentDocument', {
      value: doc,
      configurable: true,
    })
    fireEvent.load(iframe)

    expect(document.documentElement.dataset.theme).toBe('light')

    await user.click(
      screen.getByRole('button', { name: 'Ativar modo escuro' }),
    )

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.getItem('devocionais:theme')).toBe('dark')
    expect(doc.getElementById('gp-dark-mode')).not.toBeNull()

    await user.click(
      screen.getByRole('button', { name: 'Ativar modo claro' }),
    )

    expect(document.documentElement.dataset.theme).toBe('light')
    expect(window.localStorage.getItem('devocionais:theme')).toBe('light')
    expect(doc.getElementById('gp-dark-mode')).toBeNull()
  })

  it('shows empty list under Concluídos filter when nothing is marked completed', async () => {
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    await user.click(screen.getByRole('button', { name: 'Concluídos' }))
    expect(
      screen.getByText('Nenhum dia encontrado para este filtro.'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Marcar concluído' }))
    expect(screen.getByRole('button', { name: /^Dia 1\b/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Não concluídos' }))
    expect(
      screen.queryByRole('button', { name: /^Dia 1\b/i }),
    ).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Dia 2\b/i })).toBeInTheDocument()
  })
})

describe('Password gate', () => {
  beforeEach(() => {
    window.location.hash = ''
    window.localStorage.clear()
  })

  it('requires gpc26 password before showing devotionals and persists unlock', async () => {
    const user = userEvent.setup()
    render(<App initialManifest={mockManifest} />)

    expect(screen.queryByTitle('Devocional Dia 1')).not.toBeInTheDocument()
    expect(document.title).toBe('God Provider Church - Acesso')

    const input = screen.getByLabelText('Senha de acesso')
    await user.type(input, 'errada')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(
      screen.getByText('Senha incorreta. Tente novamente.'),
    ).toBeInTheDocument()
    expect(screen.queryByTitle('Devocional Dia 1')).not.toBeInTheDocument()

    await user.clear(input)
    await user.type(input, 'gpc26')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(screen.getByTitle('Devocional Dia 1')).toBeInTheDocument()
    expect(window.localStorage.getItem('devocionais:authenticated')).toBe(
      'true',
    )
  })
})

describe('Offline fallback', () => {
  beforeEach(() => {
    window.location.hash = ''
    window.localStorage.clear()
    window.localStorage.setItem('devocionais:authenticated', 'true')
  })

  it('shows offline illustration when offline and devotional is not cached, and recovers when online', async () => {
    const onLineSpy = vi
      .spyOn(window.navigator, 'onLine', 'get')
      .mockReturnValue(false)

    try {
      render(<App initialManifest={mockManifest} />)

      expect(
        await screen.findByText('Sem internet'),
      ).toBeInTheDocument()
      expect(screen.queryByTitle('Devocional Dia 1')).not.toBeInTheDocument()
      expect(
        screen.getByRole('button', { name: 'Tentar novamente' }),
      ).toBeInTheDocument()

      onLineSpy.mockReturnValue(true)
      window.dispatchEvent(new Event('online'))

      expect(
        await screen.findByTitle('Devocional Dia 1'),
      ).toBeInTheDocument()
    } finally {
      onLineSpy.mockRestore()
    }
  })

  it('keeps already-loaded devotional visible when connection drops', () => {
    const onLineSpy = vi.spyOn(window.navigator, 'onLine', 'get')
    onLineSpy.mockReturnValue(true)

    try {
      render(<App initialManifest={mockManifest} />)

      const iframe = screen.getByTitle('Devocional Dia 1')
      fireEvent.load(iframe)

      onLineSpy.mockReturnValue(false)
      window.dispatchEvent(new Event('offline'))

      expect(screen.getByTitle('Devocional Dia 1')).toBeInTheDocument()
      expect(screen.queryByText('Sem internet')).not.toBeInTheDocument()
    } finally {
      onLineSpy.mockRestore()
    }
  })
})
