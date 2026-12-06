import { apiFetch } from '../../../utils/api'

// SuperTracker2 weigh-in endpoints (api/SuperTracker/WeighInController.cs).
// Weights are stored in kg; utils/units.ts converts them for US units.
// Weeks run Monday to Sunday.

export type WeighIn = {
  id: number
  weekStart: string
  weighedOn: string
  weightKg: number
  changeKg: number | null
}

export type WeighIns = {
  weekStart: string
  weekEnd: string
  thisWeek: WeighIn | null
  entries: WeighIn[]
}

export const MIN_WEIGHT_KG = 30
export const MAX_WEIGHT_KG = 350

export function getWeighIns(today: string): Promise<WeighIns> {
  return apiFetch<WeighIns>(`/supertracker/weigh-ins?today=${today}`)
}

export function addWeighIn(date: string, weightKg: number): Promise<{ id: number }> {
  return apiFetch<{ id: number }>('/supertracker/weigh-ins', {
    method: 'POST',
    body: { date, weightKg },
  })
}

export function editWeighIn(id: number, weightKg: number): Promise<{ id: number }> {
  return apiFetch<{ id: number }>(`/supertracker/weigh-ins/${id}`, {
    method: 'PUT',
    body: { weightKg },
  })
}

export function deleteWeighIn(id: number): Promise<void> {
  return apiFetch<void>(`/supertracker/weigh-ins/${id}`, { method: 'DELETE' })
}