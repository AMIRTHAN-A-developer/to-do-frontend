import api from '../networking/api'
import type { Priority } from './personalService'

// The backend returns capitalised fields but expects lower-camelCase in the request body.
export interface ScheduledTask {
  _id: string
  Title: string
  Description: string
  Priority: Priority
  ScheduledTime: string // ISO date-time
}

interface ListResponse {
  success: boolean
  message: string
  data: ScheduledTask[]
}

export async function getScheduledTasks(): Promise<ScheduledTask[]> {
  const { data } = await api.get<ListResponse>('/api/v1-route/get-schedule')
  return data.data
}

// scheduledTime must be an ISO 8601 UTC string (e.g. 2026-11-30T09:30:00.000Z) in the future.
export interface ScheduleInput {
  title: string
  description: string
  priority: Priority
  scheduledTime: string
}

export async function createScheduledTask(payload: ScheduleInput): Promise<void> {
  await api.post('/api/v1-route/create-schedule', payload)
}

export async function updateScheduledTask(id: string, payload: ScheduleInput): Promise<void> {
  await api.put(`/api/v1-route/update-schedule/${id}`, payload)
}

export async function deleteScheduledTask(id: string): Promise<void> {
  await api.delete(`/api/v1-route/delete-schedule/${id}`)
}
