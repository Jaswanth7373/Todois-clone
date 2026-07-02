export interface Task {
  id: string
  user_id: string
  title: string
  description: string | null
  completed: boolean
  priority: 1 | 2 | 3 | 4
  due_date: string | null
  project: string
  labels: string[]
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  user_id: string
  name: string
  color: string
  created_at: string
}

export type TaskFilter = "all" | "today" | "upcoming" | "completed" | "overdue"

export interface TaskFormData {
  title: string
  description: string
  priority: 1 | 2 | 3 | 4
  due_date: string | null
  project: string
  labels: string[]
}