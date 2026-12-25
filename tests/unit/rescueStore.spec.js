import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useRescueStore } from '@/stores/rescueStore'

describe('useRescueStore', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setActivePinia(createPinia())
  })

  it('computes initial totals across seeded regions', () => {
    const store = useRescueStore()
    expect(store.regions.length).toBe(3)
    expect(store.totalRescuedKg).toBe(120 + 98 + 156)
    expect(store.totalReceivers).toBe(45 + 32 + 58)
  })

  it('submits a donation, updates region stats, trend, and persists', () => {
    const store = useRescueStore()
    const beforeKg = store.totalRescuedKg

    const entry = store.submitDonation({
      regionId: 1,
      donorName: 'Bakery Harmoni',
      foodItem: 'Roti',
      weightKg: 25,
      beneficiaries: 10,
    })

    expect(entry.weightKg).toBe(25)
    expect(store.totalRescuedKg).toBe(beforeKg + 25)
    const region1 = store.getRegionById(1)
    expect(region1.stats.donations).toBe(145)
    expect(region1.trends.items).toContain('roti')
    expect(region1.trends.monthly[region1.trends.monthly.length - 1]).toBe(9 + 25)

    // Re-instantiate store to confirm localStorage persistence
    setActivePinia(createPinia())
    const freshStore = useRescueStore()
    expect(freshStore.totalRescuedKg).toBe(beforeKg + 25)
    expect(freshStore.donations[0].donorName).toBe('Bakery Harmoni')
  })

  it('rejects invalid donation inputs', () => {
    const store = useRescueStore()
    expect(() =>
      store.submitDonation({ regionId: 1, donorName: '', foodItem: 'sayur', weightKg: 10 }),
    ).toThrow('Donor name is required')
    expect(() =>
      store.submitDonation({ regionId: 1, donorName: 'Ali', foodItem: 'sayur', weightKg: 0 }),
    ).toThrow('Weight must be positive')
  })

  it('registers a new community hub and filters by search & item', () => {
    const store = useRescueStore()
    const created = store.registerCommunity({
      name: 'RT 09 Kelurahan Hijau',
      coordinator: 'Ibu Dewi',
      description: 'Surplus bakery rescue',
      initialItems: 'roti, buah',
    })

    expect(created.id).toBe(4)
    expect(store.regions.length).toBe(4)

    store.searchQuery = 'Dewi'
    expect(store.filteredRegions.map((r) => r.id)).toEqual([4])

    store.searchQuery = ''
    store.selectedItemFilter = 'minyak'
    expect(store.filteredRegions.map((r) => r.id)).toEqual([2])
  })
})
