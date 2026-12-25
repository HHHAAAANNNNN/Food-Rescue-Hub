import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { projectProfile as initialProfile } from '@/models/Project'
import { regions as initialRegions } from '@/models/Region'

const STORAGE_KEY = 'nourishhub_rescue_state_v1'

const cloneRegions = (list) =>
  list.map((r) => ({
    ...r,
    stats: { ...r.stats },
    trends: {
      monthly: [...(r.trends?.monthly || [])],
      items: [...(r.trends?.items || [])],
    },
  }))

const readPersistedState = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed?.regions)) return null
    return {
      regions: parsed.regions,
      donations: Array.isArray(parsed.donations) ? parsed.donations : [],
    }
  } catch {
    return null
  }
}

const writePersistedState = (state) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore storage-restricted environments
  }
}

export const useRescueStore = defineStore('rescue', () => {
  const persisted = typeof window !== 'undefined' ? readPersistedState() : null

  const profile = ref({ ...initialProfile })
  const regions = ref(
    persisted?.regions ? cloneRegions(persisted.regions) : cloneRegions(initialRegions),
  )
  const donations = ref(persisted?.donations || [])
  const searchQuery = ref('')
  const selectedItemFilter = ref('all')

  const persist = () => {
    writePersistedState({
      regions: regions.value,
      donations: donations.value,
    })
  }

  const availableItems = computed(() => {
    const set = new Set()
    for (const region of regions.value) {
      for (const item of region.trends?.items || []) {
        set.add(item)
      }
    }
    return Array.from(set).sort()
  })

  const filteredRegions = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    const item = selectedItemFilter.value

    return regions.value.filter((region) => {
      const matchesItem = item === 'all' || (region.trends?.items || []).includes(item)
      if (!matchesItem) return false
      if (!q) return true
      return (
        region.name.toLowerCase().includes(q) ||
        region.coordinator.toLowerCase().includes(q) ||
        region.description.toLowerCase().includes(q) ||
        (region.trends?.items || []).some((i) => i.toLowerCase().includes(q))
      )
    })
  })

  const totalRescuedKg = computed(() =>
    regions.value.reduce((sum, r) => sum + (Number(r.stats?.donations) || 0), 0),
  )

  const totalReceivers = computed(() =>
    regions.value.reduce((sum, r) => sum + (Number(r.stats?.receivers) || 0), 0),
  )

  const totalVolunteers = computed(() =>
    regions.value.reduce((sum, r) => sum + (Number(r.stats?.volunteers) || 0), 0),
  )

  const getRegionById = (id) => {
    const numericId = Number.parseInt(id, 10)
    return regions.value.find((r) => r.id === numericId) || null
  }

  const submitDonation = ({ regionId, donorName, foodItem, weightKg, beneficiaries }) => {
    const numericId = Number.parseInt(regionId, 10)
    const kg = Number(weightKg)
    const people = Number(beneficiaries) || Math.max(1, Math.round(kg / 2))
    const cleanDonor = String(donorName || '').trim()
    const cleanItem = String(foodItem || '')
      .trim()
      .toLowerCase()

    if (!cleanDonor) throw new Error('Donor name is required')
    if (!cleanItem) throw new Error('Food item is required')
    if (!Number.isFinite(kg) || kg <= 0) throw new Error('Weight must be positive')

    const idx = regions.value.findIndex((r) => r.id === numericId)
    if (idx === -1) throw new Error(`Region not found: ${regionId}`)

    const target = regions.value[idx]
    const updatedMonthly = [...(target.trends?.monthly || [0, 0, 0, 0, 0, 0])]
    updatedMonthly[updatedMonthly.length - 1] =
      (Number(updatedMonthly[updatedMonthly.length - 1]) || 0) + kg

    const updatedItems = target.trends?.items?.includes(cleanItem)
      ? [...target.trends.items]
      : [...(target.trends?.items || []), cleanItem]

    const updatedRegion = {
      ...target,
      stats: {
        ...target.stats,
        donations: (Number(target.stats?.donations) || 0) + kg,
        receivers: (Number(target.stats?.receivers) || 0) + people,
        stock: (Number(target.stats?.stock) || 0) + kg,
      },
      trends: {
        monthly: updatedMonthly,
        items: updatedItems,
      },
    }

    regions.value = regions.value.map((r, i) => (i === idx ? updatedRegion : r))

    const entry = {
      id: Date.now(),
      regionId: numericId,
      regionName: target.name,
      donorName: cleanDonor,
      foodItem: cleanItem,
      weightKg: kg,
      beneficiaries: people,
      createdAt: new Date().toISOString(),
    }
    donations.value = [entry, ...donations.value]
    persist()
    return entry
  }

  const registerCommunity = ({ name, coordinator, description, initialItems }) => {
    const cleanName = String(name || '').trim()
    const cleanCoord = String(coordinator || '').trim()
    const cleanDesc = String(description || '').trim()

    if (!cleanName) throw new Error('Community name is required')
    if (!cleanCoord) throw new Error('Coordinator name is required')

    const parsedItems = String(initialItems || 'sayur, beras')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)

    const nextId = regions.value.reduce((max, r) => Math.max(max, r.id), 0) + 1
    const newRegion = {
      id: nextId,
      name: cleanName,
      coordinator: cleanCoord,
      description:
        cleanDesc || 'Active community hub rescuing surplus food and supporting local families.',
      stats: {
        donations: 0,
        receivers: 0,
        volunteers: 1,
        stock: 0,
      },
      trends: {
        monthly: [0, 0, 0, 0, 0, 0],
        items: parsedItems.length ? parsedItems : ['sayur'],
      },
    }

    regions.value = [...regions.value, newRegion]
    persist()
    return newRegion
  }

  const resetDemoData = () => {
    regions.value = cloneRegions(initialRegions)
    donations.value = []
    searchQuery.value = ''
    selectedItemFilter.value = 'all'
    persist()
  }

  return {
    profile,
    regions,
    donations,
    searchQuery,
    selectedItemFilter,
    availableItems,
    filteredRegions,
    totalRescuedKg,
    totalReceivers,
    totalVolunteers,
    getRegionById,
    submitDonation,
    registerCommunity,
    resetDemoData,
  }
})
