"use client"

import { useState, useRef, useEffect } from "react"
import { Plus, Calendar, Flag, X, Hash } from "lucide-react"
import type { Task, TaskFormData, Project } from "@/lib/types"
import { format } from "date-fns"

interface AddTaskFormProps {
  onSubmit: (data: TaskFormData) => void
  onCancel: () => void
  editingTask?: Task | null
  projects: Project[]
  defaultProject?: string
}

export function AddTaskForm({
  onSubmit,
  onCancel,
  editingTask,
  projects,
  defaultProject = "inbox",
}: AddTaskFormProps) {
  const [title, setTitle] = useState(editingTask?.title || "")
  const [description, setDescription] = useState(editingTask?.description || "")
  const [priority, setPriority] = useState<1 | 2 | 3 | 4>(editingTask?.priority || 4)
  const [dueDate, setDueDate] = useState<string>(
    editingTask?.due_date ? editingTask.due_date.split("T")[0] : ""
  )
  const [project, setProject] = useState(editingTask?.project || defaultProject)
  const [showPriorityMenu, setShowPriorityMenu] = useState(false)
  const [showProjectMenu, setShowProjectMenu] = useState(false)

  const titleRef = useRef<HTMLInputElement>(null)
  const dateInputRef = useRef<HTMLInputElement>(null)
  const priorityRef = useRef<HTMLDivElement>(null)
  const projectRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (priorityRef.current && !priorityRef.current.contains(event.target as Node)) {
        setShowPriorityMenu(false)
      }
      if (projectRef.current && !projectRef.current.contains(event.target as Node)) {
        setShowProjectMenu(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      priority,
      due_date: dueDate ? new Date(dueDate + "T00:00:00").toISOString() : null,
      project,
      labels: [],
    })
  }

  const handleDateButtonClick = () => {
    try {
      dateInputRef.current?.showPicker()
    } catch {
      // Fallback for browsers that don't support showPicker
      dateInputRef.current?.click()
    }
  }

  const priorityOptions = [
    { value: 1 as const, label: "Priority 1", color: "text-red-500" },
    { value: 2 as const, label: "Priority 2", color: "text-orange-500" },
    { value: 3 as const, label: "Priority 3", color: "text-blue-500" },
    { value: 4 as const, label: "Priority 4", color: "text-muted-foreground" },
  ]

  return (
    <form onSubmit={handleSubmit} className="border border-border rounded-lg p-4 bg-card">
      <input
        ref={titleRef}
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task name"
        className="w-full text-sm font-medium bg-transparent border-none outline-none placeholder:text-muted-foreground text-foreground"
      />
      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description"
        rows={2}
        className="w-full mt-2 text-sm bg-transparent border-none outline-none placeholder:text-muted-foreground text-muted-foreground resize-none"
      />

      <div className="flex items-center gap-2 mt-3 flex-wrap">
        {/* Due Date */}
        <div className="flex items-center gap-1">
          {/* Hidden native date input triggered programmatically */}
          <input
            ref={dateInputRef}
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={handleDateButtonClick}
            className={`flex items-center gap-1.5 px-2 py-1 text-xs rounded border transition ${
              dueDate
                ? "border-green-500 text-green-500"
                : "border-border text-muted-foreground hover:bg-muted"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            {dueDate ? format(new Date(dueDate + "T00:00:00"), "MMM d") : "Due date"}
          </button>
          {dueDate && (
            <button
              type="button"
              onClick={() => setDueDate("")}
              className="p-0.5 text-muted-foreground hover:text-foreground transition"
              aria-label="Clear due date"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Priority */}
        <div className="relative" ref={priorityRef}>
          <button
            type="button"
            onClick={() => setShowPriorityMenu(!showPriorityMenu)}
            className={`flex items-center gap-1.5 px-2 py-1 text-xs rounded border transition ${
              priority < 4
                ? `border-current ${priorityOptions.find((p) => p.value === priority)?.color}`
                : "border-border text-muted-foreground hover:bg-muted"
            }`}
          >
            <Flag className="h-3.5 w-3.5" />
            {priority < 4 ? `P${priority}` : "Priority"}
          </button>
          {showPriorityMenu && (
            <div className="absolute left-0 top-full mt-1 w-36 bg-popover border border-border rounded-lg shadow-lg py-1 z-20">
              {priorityOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setPriority(option.value)
                    setShowPriorityMenu(false)
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition ${option.color}`}
                >
                  <Flag className="h-4 w-4" />
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Project */}
        <div className="relative" ref={projectRef}>
          <button
            type="button"
            onClick={() => setShowProjectMenu(!showProjectMenu)}
            className="flex items-center gap-1.5 px-2 py-1 text-xs rounded border border-border text-muted-foreground hover:bg-muted transition"
          >
            <Hash className="h-3.5 w-3.5" />
            {project}
          </button>
          {showProjectMenu && (
            <div className="absolute left-0 top-full mt-1 w-40 bg-popover border border-border rounded-lg shadow-lg py-1 z-20 max-h-48 overflow-y-auto">
              <button
                type="button"
                onClick={() => {
                  setProject("inbox")
                  setShowProjectMenu(false)
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition text-foreground"
              >
                <Hash className="h-4 w-4 text-blue-500" />
                Inbox
              </button>
              {projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setProject(p.name)
                    setShowProjectMenu(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition text-foreground"
                >
                  <Hash className="h-4 w-4" style={{ color: p.color }} />
                  {p.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-border">
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 text-sm rounded-lg hover:bg-muted transition text-muted-foreground"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!title.trim()}
          className="px-3 py-1.5 text-sm rounded-lg bg-[#dc4c3e] hover:bg-[#c53d31] text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {editingTask ? "Save" : "Add task"}
        </button>
      </div>
    </form>
  )
}

interface AddTaskButtonProps {
  onClick: () => void
}

export function AddTaskButton({ onClick }: AddTaskButtonProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#dc4c3e] hover:bg-[#dc4c3e]/10 rounded-lg transition group"
    >
      <div className="w-5 h-5 rounded-full flex items-center justify-center group-hover:bg-[#dc4c3e] group-hover:text-white transition">
        <Plus className="h-4 w-4" />
      </div>
      Add task
    </button>
  )
}