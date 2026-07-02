"use client"

import { useState } from "react"
import type { Task, TaskFilter, TaskFormData, Project } from "@/lib/types"
import { TaskItem } from "./task-item"
import { AddTaskForm, AddTaskButton } from "./add-task-form"
import { Search, Calendar, Inbox, CalendarDays, CheckSquare, X, AlertCircle } from "lucide-react"
import { isPast, isToday, parseISO, startOfDay } from "date-fns"

interface TaskListProps {
  tasks: Task[]
  filter: TaskFilter
  currentProject: string | null
  projects: Project[]
  searchQuery: string
  onSearchChange: (query: string) => void
  onAddTask: (data: TaskFormData) => void
  onToggleTask: (id: string, completed: boolean) => void
  onDeleteTask: (id: string) => void
  onEditTask: (task: Task, data: TaskFormData) => void
}

export function TaskList({
  tasks,
  filter,
  currentProject,
  projects,
  searchQuery,
  onSearchChange,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onEditTask,
}: TaskListProps) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const getTitle = () => {
    if (currentProject === "inbox") return "Inbox"
    if (currentProject) return `#${currentProject}`
    switch (filter) {
      case "today":
        return "Today"
      case "upcoming":
        return "Upcoming"
      case "completed":
        return "Completed"
      case "overdue":
        return "Overdue"
      default:
        return "All Tasks"
    }
  }

  const getIcon = () => {
    if (currentProject === "inbox") return <Inbox className="h-6 w-6 text-blue-500" />
    if (currentProject) return null
    switch (filter) {
      case "today":
        return <Calendar className="h-6 w-6 text-green-500" />
      case "upcoming":
        return <CalendarDays className="h-6 w-6 text-purple-500" />
      case "completed":
        return <CheckSquare className="h-6 w-6 text-emerald-500" />
      case "overdue":
        return <AlertCircle className="h-6 w-6 text-red-500" />
      default:
        return null
    }
  }

  const handleEditSubmit = (data: TaskFormData) => {
    if (editingTask) {
      onEditTask(editingTask, data)
      setEditingTask(null)
    }
  }

  // For "today" view: split tasks into overdue (past & not today) and today's tasks
  const isOverdueTask = (task: Task) => {
    if (!task.due_date || task.completed) return false
    const date = parseISO(task.due_date)
    return isPast(startOfDay(date)) && !isToday(date)
  }

  const overdueTasks = filter === "today" ? tasks.filter(isOverdueTask) : []
  const mainTasks = filter === "today" ? tasks.filter((t) => !isOverdueTask(t)) : tasks

  const renderTaskItem = (task: Task) =>
    editingTask?.id === task.id ? (
      <AddTaskForm
        key={task.id}
        editingTask={task}
        projects={projects}
        onSubmit={handleEditSubmit}
        onCancel={() => setEditingTask(null)}
      />
    ) : (
      <TaskItem
        key={task.id}
        task={task}
        onToggle={onToggleTask}
        onDelete={onDeleteTask}
        onEdit={setEditingTask}
      />
    )

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 py-8 lg:px-8">
        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#dc4c3e] focus:border-transparent transition text-sm"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          {getIcon()}
          <h1 className="text-2xl font-bold text-foreground">{getTitle()}</h1>
          <span className="text-sm text-muted-foreground">
            {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
          </span>
        </div>

        {/* ── Overdue section (shown inside "Today" view if there are past-due tasks) ── */}
        {filter === "today" && overdueTasks.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="h-4 w-4 text-red-500" />
              <h2 className="text-sm font-semibold text-red-500 uppercase tracking-wide">
                Overdue
              </h2>
              <span className="text-xs font-medium text-red-500 bg-red-50 dark:bg-red-950/40 px-1.5 py-0.5 rounded-full">
                {overdueTasks.length}
              </span>
            </div>
            <div className="space-y-1 border-l-2 border-red-200 dark:border-red-900 pl-3">
              {overdueTasks.map(renderTaskItem)}
            </div>
            {/* Divider between overdue and today */}
            <div className="mt-4 mb-4 flex items-center gap-3">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground font-medium">Today</span>
              <div className="flex-1 h-px bg-border" />
            </div>
          </div>
        )}

        {/* ── Dedicated Overdue view (when filter === "overdue") ── */}
        {filter === "overdue" && tasks.length > 0 && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            These tasks are past their due date and have not been completed. Reschedule or complete them.
          </div>
        )}

        {/* Main task list */}
        <div className="space-y-1">
          {mainTasks.map(renderTaskItem)}
        </div>

        {/* Add task (hidden in overdue + completed views) */}
        {filter !== "completed" && filter !== "overdue" && (
          <div className="mt-4">
            {showAddForm ? (
              <AddTaskForm
                projects={projects}
                defaultProject={currentProject || "inbox"}
                onSubmit={(data) => {
                  onAddTask(data)
                  setShowAddForm(false)
                }}
                onCancel={() => setShowAddForm(false)}
              />
            ) : (
              <AddTaskButton onClick={() => setShowAddForm(true)} />
            )}
          </div>
        )}

        {/* Empty state */}
        {tasks.length === 0 && overdueTasks.length === 0 && !showAddForm && (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
              {filter === "completed" ? (
                <CheckSquare className="h-8 w-8 text-muted-foreground" />
              ) : filter === "overdue" ? (
                <AlertCircle className="h-8 w-8 text-muted-foreground" />
              ) : (
                <Inbox className="h-8 w-8 text-muted-foreground" />
              )}
            </div>
            <h3 className="text-lg font-medium text-foreground mb-1">
              {searchQuery
                ? "No tasks found"
                : filter === "completed"
                ? "No completed tasks"
                : filter === "overdue"
                ? "No overdue tasks"
                : "All clear!"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {searchQuery
                ? "Try a different search term"
                : filter === "completed"
                ? "Completed tasks will appear here"
                : filter === "overdue"
                ? "Great job staying on top of everything!"
                : "Add a task to get started"}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}