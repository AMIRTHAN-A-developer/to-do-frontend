import api from '../networking/api'

export interface DailyTask {
  _id: string
  Task: string
}

interface ListResponse {
  success: boolean
  message: string
  data: DailyTask[]
}

export interface DailyTaskInput {
  Task: string
}

export async function getDailyTasks(): Promise<DailyTask[]> {
  const { data } = await api.get<ListResponse>('/api/v1-route/get-tasks')
  return data.data
}

export async function createDailyTask(payload: DailyTaskInput): Promise<void> {
  await api.post('/api/v1-route/create-daily', payload)
}

export async function deleteDailyTask(id: string): Promise<void> {
  await api.delete(`/api/v1-route/delete-task/${id}`)
}
