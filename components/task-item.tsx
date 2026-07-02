"use client"

import { useState, useRef, useEffect } from "react"
import { Circle, CheckCircle2, Flag, Calendar, Trash2, Edit3, X, MoreHorizontal } from "lucide-react"
import type { Task } from "@/lib/types"
import { format, isToday, isTomorrow, isPast, parseISO } from "date-fns"

interface TaskItemProps {
  task: Task
  onToggle: (id: string, completed: boolean) => void
  onDelete: (id: string) => void
  onEdit: (task: Task) => void
}

export function TaskItem({ task, onToggle, onDelete, onEdit }: TaskItemProps) {
  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const priorityColors = {
    1: "text-red-500 border-red-500",
    2: "text-orange-500 border-orange-500",
    3: "text-blue-500 border-blue-500",
    4: "text-muted-foreground border-muted-foreground/50",
  }

  const formatDueDate = (dateStr: string | null) => {
    if (!dateStr) return null
    const date = parseISO(dateStr)
    if (isToday(date)) return "Today"
    if (isTomorrow(date)) return "Tomorrow"
    return format(date, "MMM d")
  }

  const getDueDateColor = (dateStr: string | null) => {
    if (!dateStr) return "text-muted-foreground"
    const date = parseISO(dateStr)
    if (isPast(date) && !isToday(date)) return "text-red-500"
    if (isToday(date)) return "text-green-500"
    return "text-muted-foreground"
  }

  return (
    <div
      className={`group flex items-start gap-3 p-3 rounded-lg border border-transparent hover:border-border hover:bg-muted/50 transition ${
        task.completed ? "opacity-60" : ""
      }`}
    >
      <button
        onClick={() => onToggle(task.id, !task.completed)}
        className={`mt-0.5 flex-shrink-0 transition-colors ${priorityColors[task.priority]}`}
        aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
      >
        {task.completed ? (
          <CheckCircle2 className="h-5 w-5" />
        ) : (
          <Circle className="h-5 w-5" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p
          className={`text-sm text-foreground ${
            task.completed ? "line-through text-muted-foreground" : ""
          }`}
        >
          {task.title}
        </p>
        {task.description && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {task.description}
          </p>
        )}
        <div className="flex items-center gap-3 mt-2">
          {task.due_date && (
            <span className={`flex items-center gap-1 text-xs ${getDueDateColor(task.due_date)}`}>
              <Calendar className="h-3 w-3" />
              {formatDueDate(task.due_date)}
            </span>
          )}
          {task.project !== "inbox" && (
            <span className="text-xs text-muted-foreground">
              #{task.project}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity" ref={menuRef}>
        <button
          onClick={() => onEdit(task)}
          className="p-1.5 hover:bg-muted rounded transition text-muted-foreground hover:text-foreground"
          aria-label="Edit task"
        >
          <Edit3 className="h-4 w-4" />
        </button>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1.5 hover:bg-muted rounded transition text-muted-foreground hover:text-foreground"
            aria-label="More options"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full mt-1 w-40 bg-popover border border-border rounded-lg shadow-lg py-1 z-10">
              <button
                onClick={() => {
                  onDelete(task.id)
                  setShowMenu(false)
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-muted transition"
              >
                <Trash2 className="h-4 w-4" />
                Delete task
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
