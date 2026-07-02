"use client"

import { useState, useMemo } from "react"
import useSWR, { mutate } from "swr"
import { createClient } from "@/lib/supabase/client"
import { Sidebar } from "@/components/sidebar"
import { TaskList } from "@/components/task-list"
import { AddProjectModal } from "@/components/add-project-modal"
import type { Task, TaskFilter, TaskFormData, Project } from "@/lib/types"
import { isToday, isFuture, isPast, parseISO, startOfDay } from "date-fns"
import { Loader2 } from "lucide-react"

const fetcher = async (key: string) => {
  const supabase = createClient()

  if (key === "tasks") {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false })
    if (error) throw error
    return data as Task[]
  }

  if (key === "projects") {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: true })
    if (error) throw error
    return data as Project[]
  }

  if (key === "user") {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    if (error) throw error
    return user
  }

  return null
}

// A task is overdue if it has a due_date in the past (not today), and is not completed
const isOverdue = (task: Task) => {
  if (!task.due_date || task.completed) return false
  const date = parseISO(task.due_date)
  return isPast(startOfDay(date)) && !isToday(date)
}

export default function AppPage() {
  const [filter, setFilter] = useState<TaskFilter>("all")
  const [currentProject, setCurrentProject] = useState<string | null>("inbox")
  const [searchQuery, setSearchQuery] = useState("")
  const [showAddProject, setShowAddProject] = useState(false)

  const { data: tasks = [], isLoading: tasksLoading } = useSWR("tasks", fetcher)
  const { data: projects = [], isLoading: projectsLoading } = useSWR("projects", fetcher)
  const { data: user, isLoading: userLoading } = useSWR("user", fetcher)

  const filteredTasks = useMemo(() => {
    let result = tasks as Task[]

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          task.description?.toLowerCase().includes(query) ||
          task.labels.some((label) => label.toLowerCase().includes(query))
      )
    }

    // Project filter
    if (currentProject) {
      result = result.filter((task) => task.project === currentProject)
    }

    // View filter
    switch (filter) {
      case "today":
        // Show today's tasks AND overdue tasks together (overdue section rendered in TaskList)
        result = result.filter(
          (task) =>
            !task.completed &&
            task.due_date &&
            (isToday(parseISO(task.due_date)) || isOverdue(task))
        )
        break
      case "upcoming":
        result = result.filter(
          (task) =>
            !task.completed &&
            task.due_date &&
            isFuture(parseISO(task.due_date)) &&
            !isToday(parseISO(task.due_date))
        )
        break
      case "completed":
        result = result.filter((task) => task.completed)
        break
      case "overdue":
        result = result.filter(isOverdue)
        break
      default:
        if (!currentProject) {
          result = result.filter((task) => !task.completed)
        }
    }

    return result
  }, [tasks, filter, currentProject, searchQuery])

  const taskCounts = useMemo(() => {
    const allTasks = tasks as Task[]

    return {
      inbox: allTasks.filter((t) => t.project === "inbox" && !t.completed).length,
      today: allTasks.filter(
        (t) => !t.completed && t.due_date && isToday(parseISO(t.due_date))
      ).length,
      upcoming: allTasks.filter(
        (t) =>
          !t.completed &&
          t.due_date &&
          isFuture(parseISO(t.due_date)) &&
          !isToday(parseISO(t.due_date))
      ).length,
      completed: allTasks.filter((t) => t.completed).length,
      overdue: allTasks.filter(isOverdue).length,
    }
  }, [tasks])

  const handleAddTask = async (data: TaskFormData) => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    const { error } = await supabase.from("tasks").insert({
      user_id: user.id,
      title: data.title,
      description: data.description || null,
      priority: data.priority,
      due_date: data.due_date,
      project: data.project,
      labels: data.labels,
    })

    if (!error) {
      mutate("tasks")
    }
  }

  const handleToggleTask = async (id: string, completed: boolean) => {
    const supabase = createClient()

    const { error } = await supabase
      .from("tasks")
      .update({ completed })
      .eq("id", id)

    if (!error) {
      mutate("tasks")
    }
  }

  const handleDeleteTask = async (id: string) => {
    const supabase = createClient()

    const { error } = await supabase.from("tasks").delete().eq("id", id)

    if (!error) {
      mutate("tasks")
    }
  }

  const handleEditTask = async (task: Task, data: TaskFormData) => {
    const supabase = createClient()

    const { error } = await supabase
      .from("tasks")
      .update({
        title: data.title,
        description: data.description || null,
        priority: data.priority,
        due_date: data.due_date,
        project: data.project,
        labels: data.labels,
      })
      .eq("id", task.id)

    if (!error) {
      mutate("tasks")
    }
  }

  const handleAddProject = async (name: string, color: string) => {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    const { error } = await supabase.from("projects").insert({
      user_id: user.id,
      name,
      color,
    })

    if (!error) {
      mutate("projects")
    }
  }

  if (tasksLoading || projectsLoading || userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-[#dc4c3e]" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar
        currentFilter={filter}
        currentProject={currentProject}
        onFilterChange={setFilter}
        onProjectChange={setCurrentProject}
        projects={projects as Project[]}
        taskCounts={taskCounts}
        onAddProject={() => setShowAddProject(true)}
        userEmail={user?.email || ""}
      />

      <main className="flex-1 flex flex-col min-h-screen lg:ml-0">
        <TaskList
          tasks={filteredTasks}
          filter={filter}
          currentProject={currentProject}
          projects={projects as Project[]}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAddTask={handleAddTask}
          onToggleTask={handleToggleTask}
          onDeleteTask={handleDeleteTask}
          onEditTask={handleEditTask}
        />
      </main>

      <AddProjectModal
        isOpen={showAddProject}
        onClose={() => setShowAddProject(false)}
        onSubmit={handleAddProject}
      />
    </div>
  )
}