import { beforeEach, describe, expect, it } from 'vitest'
import { useLanguage } from '@/composables/useLanguage'

describe('useLanguage', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('switches language, persists selection, and translates keys', () => {
    const { setLanguage, currentLanguage, t } = useLanguage()

    setLanguage('id')
    expect(currentLanguage.value).toBe('id')
    expect(document.documentElement.lang).toBe('id')
    expect(window.localStorage.getItem('nourishhub_language')).toBe('id')
    expect(t('navbar.aboutUs')).toBe('Tentang Kami')

    setLanguage('en')
    expect(t('navbar.aboutUs')).toBe('About Us')
  })

  it('ignores unsupported language codes and returns key for missing translations', () => {
    const { setLanguage, currentLanguage, t } = useLanguage()
    const prev = currentLanguage.value
    setLanguage('xx')
    expect(currentLanguage.value).toBe(prev)
    expect(t('nonexistent.path')).toBe('nonexistent.path')
  })
})
