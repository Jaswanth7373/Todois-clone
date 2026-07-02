"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import {
  CheckCircle2,
  Inbox,
  Calendar,
  CalendarDays,
  CheckSquare,
  Plus,
  Hash,
  Menu,
  X,
  LogOut,
  AlertCircle,
} from "lucide-react"
import type { Project, TaskFilter } from "@/lib/types"

interface SidebarProps {
  currentFilter: TaskFilter
  currentProject: string | null
  onFilterChange: (filter: TaskFilter) => void
  onProjectChange: (project: string | null) => void
  projects: Project[]
  taskCounts: {
    inbox: number
    today: number
    upcoming: number
    completed: number
    overdue: number
  }
  onAddProject: () => void
  userEmail: string
}

export function Sidebar({
  currentFilter,
  currentProject,
  onFilterChange,
  onProjectChange,
  projects,
  taskCounts,
  onAddProject,
  userEmail,
}: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [projectsExpanded, setProjectsExpanded] = useState(true)
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
    router.refresh()
  }

  const navItems = [
    {
      id: "inbox" as const,
      label: "Inbox",
      icon: Inbox,
      iconColor: "text-blue-500",
      count: taskCounts.inbox,
      filter: "all" as TaskFilter,
      project: "inbox",
    },
    {
      id: "today" as const,
      label: "Today",
      icon: Calendar,
      iconColor: "text-green-500",
      count: taskCounts.today,
      filter: "today" as TaskFilter,
      project: null,
    },
    {
      id: "upcoming" as const,
      label: "Upcoming",
      icon: CalendarDays,
      iconColor: "text-purple-500",
      count: taskCounts.upcoming,
      filter: "upcoming" as TaskFilter,
      project: null,
    },
    {
      id: "overdue" as const,
      label: "Overdue",
      icon: AlertCircle,
      iconColor: "text-red-500",
      count: taskCounts.overdue,
      filter: "overdue" as TaskFilter,
      project: null,
    },
    {
      id: "completed" as const,
      label: "Completed",
      icon: CheckSquare,
      iconColor: "text-emerald-500",
      count: taskCounts.completed,
      filter: "completed" as TaskFilter,
      project: null,
    },
  ]

  const handleNavClick = (item: (typeof navItems)[0]) => {
    if (item.id === "inbox") {
      onProjectChange("inbox")
      onFilterChange("all")
    } else {
      onProjectChange(null)
      onFilterChange(item.filter)
    }
    setIsOpen(false)
  }

  const isNavActive = (item: (typeof navItems)[0]) => {
    if (item.id === "inbox") {
      return currentProject === "inbox" && currentFilter === "all"
    }
    return currentFilter === item.filter && currentProject === null
  }

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-background border border-border hover:bg-muted transition"
        aria-label="Toggle menu"
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-sidebar border-r border-sidebar-border flex flex-col transform transition-transform lg:transform-none ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-sidebar-border">
          <Link href="/app" className="flex items-center gap-2">
            <CheckCircle2 className="h-7 w-7 text-[#dc4c3e]" />
            <span className="text-xl font-bold text-sidebar-foreground">Todoist</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-2">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => handleNavClick(item)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                    isNavActive(item)
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                  }`}
                >
                  <item.icon className={`h-5 w-5 ${item.iconColor}`} />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.count > 0 && (
                    <span
                      className={`text-xs font-medium ${
                        item.id === "overdue"
                          ? "text-red-500 bg-red-50 dark:bg-red-950/40 px-1.5 py-0.5 rounded-full"
                          : "text-muted-foreground"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>

          {/* Projects Section */}
          <div className="mt-6">
            <div
              className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-lg transition cursor-pointer"
              onClick={() => setProjectsExpanded(!projectsExpanded)}
            >
              <span className="flex-1 text-left">Projects</span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onAddProject()
                }}
                className="p-1 hover:bg-sidebar-accent rounded transition"
                aria-label="Add project"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {projectsExpanded && (
              <ul className="mt-1 space-y-1">
                {projects.map((project) => (
                  <li key={project.id}>
                    <button
                      onClick={() => {
                        onProjectChange(project.name)
                        onFilterChange("all")
                        setIsOpen(false)
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition pl-8 ${
                        currentProject === project.name
                          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                          : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                      }`}
                    >
                      <Hash className="h-4 w-4" style={{ color: project.color }} />
                      <span className="flex-1 text-left truncate">{project.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </nav>

        {/* User section */}
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#dc4c3e] flex items-center justify-center text-white font-medium text-sm">
              {userEmail.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {userEmail}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-sidebar-accent rounded-lg transition text-muted-foreground hover:text-sidebar-foreground"
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}