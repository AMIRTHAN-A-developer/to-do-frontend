import api from '../networking/api'
import type { Priority } from './personalService'

export type ProjectStatus = 'Started' | 'Not Started'

// startDate only exists when status is 'Started'.
export interface Project {
  _id: string
  projectName: string
  description?: string
  priority: Priority
  status: ProjectStatus
  startDate?: string
  createdAt: string
}

interface ListResponse {
  success: boolean
  message: string
  data: Project[]
}

export async function getProjects(): Promise<Project[]> {
  const { data } = await api.get<ListResponse>('/api/v1-route/get-project')
  return data.data
}

// Payload for POST /create-project and PUT /update-project/:id.
// startDate is required when status is 'Started' and must be omitted otherwise.
export interface ProjectInput {
  projectName: string
  description?: string
  priority: Priority
  status: ProjectStatus
  startDate?: string
}

export async function createProject(payload: ProjectInput): Promise<void> {
  await api.post('/api/v1-route/create-project', payload)
}

export async function updateProject(id: string, payload: ProjectInput): Promise<void> {
  await api.put(`/api/v1-route/update-project/${id}`, payload)
}

export async function deleteProject(id: string): Promise<void> {
  await api.delete(`/api/v1-route/delete-project/${id}`)
}
