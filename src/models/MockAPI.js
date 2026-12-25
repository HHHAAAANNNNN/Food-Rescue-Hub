import { projectProfile } from './Project'
import { regions } from './Region'

export const fetchMainDashboardData = () =>
  new Promise((resolve) => {
    setTimeout(() => resolve({ projectProfile, regions }), 300)
  })

export const fetchRegionData = (id) =>
  new Promise((resolve, reject) => {
    const region = regions.find((r) => r.id === Number.parseInt(id, 10))
    setTimeout(() => {
      if (region) {
        resolve(region)
      } else {
        reject(new Error(`Region not found: ${id}`))
      }
    }, 300)
  })
