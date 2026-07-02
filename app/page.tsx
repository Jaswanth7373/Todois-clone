import Link from "next/link"
import { CheckCircle2, ArrowRight, Calendar, Sparkles, Users } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect("/app")
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-8 w-8 text-[#dc4c3e]" />
              <span className="text-2xl font-bold text-foreground">Todoist</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/auth/login"
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition"
              >
                Log in
              </Link>
              <Link
                href="/auth/sign-up"
                className="text-sm font-medium px-4 py-2 bg-[#dc4c3e] hover:bg-[#c53d31] text-white rounded-lg transition"
              >
                Start for free
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance">
            Organize your work and life, finally.
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-balance">
            Become focused, organized, and calm with Todoist. The world&apos;s #1 task manager and to-do list app.
          </p>
          <Link
            href="/auth/sign-up"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#dc4c3e] hover:bg-[#c53d31] text-white font-medium rounded-lg transition text-lg"
          >
            Start for free
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground text-center mb-12">
            Why choose Todoist?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: CheckCircle2,
                title: "Quick task capture",
                description: "Add tasks in seconds with natural language recognition and smart scheduling.",
              },
              {
                icon: Calendar,
                title: "Due dates & reminders",
                description: "Never miss a deadline with powerful scheduling and reminder options.",
              },
              {
                icon: Sparkles,
                title: "Priority levels",
                description: "Focus on what matters most with four priority levels to organize your tasks.",
              },
              {
                icon: Users,
                title: "Projects & labels",
                description: "Keep everything organized with projects, labels, and filters.",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="p-6 rounded-xl bg-card border border-border hover:shadow-lg transition"
              >
                <div className="w-12 h-12 rounded-lg bg-[#dc4c3e]/10 flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-[#dc4c3e]" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6">
            Ready to get organized?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join millions of people who organize work and life with Todoist.
          </p>
          <Link
            href="/auth/sign-up"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#dc4c3e] hover:bg-[#c53d31] text-white font-medium rounded-lg transition text-lg"
          >
            Get started - it&apos;s free
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 sm:px-6 lg:px-8 border-t border-border">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-[#dc4c3e]" />
            <span className="text-lg font-bold text-foreground">Todoist</span>
          </div>
          <p className="text-sm text-muted-foreground">
            A Todoist clone built with Next.js and Supabase
          </p>
        </div>
      </footer>
    </div>
  )
}