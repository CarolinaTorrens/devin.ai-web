import { afterEach, describe, expect, it, vi } from 'vitest'
import { downloadFile, readFileAsText } from './files'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('downloadFile', () => {
  it('creates a temporary link, clicks it and cleans up', () => {
    const createObjectURL = vi.fn(() => 'blob:mock')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    downloadFile('gastos.json', '[]', 'application/json')

    expect(createObjectURL).toHaveBeenCalledOnce()
    expect(click).toHaveBeenCalledOnce()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock')
    expect(document.querySelector('a')).toBeNull()
  })
})

describe('readFileAsText', () => {
  it('resolves with the file contents', async () => {
    const file = new File(['[{"id":"a"}]'], 'gastos.json', { type: 'application/json' })
    await expect(readFileAsText(file)).resolves.toBe('[{"id":"a"}]')
  })
})
