import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import RescueActionModal from '@/components/RescueActionModal.vue'
import { useRescueStore } from '@/stores/rescueStore'

describe('RescueActionModal', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setActivePinia(createPinia())
  })

  it('submits a food donation and updates the Pinia store', async () => {
    const store = useRescueStore()
    const initialKg = store.totalRescuedKg

    const wrapper = mount(RescueActionModal, {
      props: {
        open: true,
        initialTab: 'donation',
        defaultRegionId: 1,
      },
      global: {
        stubs: {
          Teleport: true,
        },
      },
    })

    await wrapper.find('input[placeholder*="Warung"]').setValue('Resto Lestari')
    await wrapper.find('input[placeholder*="sayur"]').setValue('nasi')
    await wrapper.find('form').trigger('submit')

    expect(store.totalRescuedKg).toBe(initialKg + 15)
    expect(wrapper.emitted('submitted')).toBeTruthy()
  })

  it('switches to community tab and creates a hub', async () => {
    const store = useRescueStore()
    const wrapper = mount(RescueActionModal, {
      props: {
        open: true,
        initialTab: 'donation',
      },
      global: {
        stubs: {
          Teleport: true,
        },
      },
    })

    const tabs = wrapper.findAll('[role="tab"]')
    await tabs[1].trigger('click')

    await wrapper.find('input[placeholder*="RT 07"]').setValue('RT 12 Kelurahan Baru')
    await wrapper.find('input[placeholder*="Rina"]').setValue('Pak Budi')
    await wrapper.find('form').trigger('submit')

    expect(store.regions.some((r) => r.name === 'RT 12 Kelurahan Baru')).toBe(true)
  })
})
