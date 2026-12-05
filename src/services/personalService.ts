import api from '../networking/api'

export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent'

// Dates only apply when Deadline is 'Yes': StartDate is then required, EndDate is optional.
export interface PersonalTask {
  _id: string
  Title: string
  Description: string
  Priority: Priority
  Deadline: 'Yes' | 'No'
  StartDate?: string
  EndDate?: string
  createdAt: string
}

interface ListResponse {
  success: boolean
  message: string
  data: PersonalTask[]
}

export async function getPersonalTasks(): Promise<PersonalTask[]> {
  const { data } = await api.get<ListResponse>('/api/v1-route/get-personal')
  return data.data
}

export interface PersonalTaskInput {
  Title: string
  Description: string
  Priority: Priority
  Deadline: 'Yes' | 'No'
  StartDate?: string
  EndDate?: string
}

export async function createPersonalTask(payload: PersonalTaskInput): Promise<void> {
  await api.post('/api/v1-route/create-personal', payload)
}

export async function updatePersonalTask(id: string, payload: PersonalTaskInput): Promise<void> {
  await api.put(`/api/v1-route/update-personal/${id}`, payload)
}

export async function deletePersonalTask(id: string): Promise<void> {
  await api.delete(`/api/v1-route/delete-personal/${id}`)
}
