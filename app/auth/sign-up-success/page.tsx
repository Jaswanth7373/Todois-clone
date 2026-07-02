import Link from "next/link"
import { CheckCircle2, Mail } from "lucide-react"

export default function SignUpSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center">
        <div className="flex items-center justify-center gap-2 mb-6">
          <CheckCircle2 className="h-10 w-10 text-[#dc4c3e]" />
          <span className="text-3xl font-bold text-foreground">Todoist</span>
        </div>

        <div className="mb-6">
          <div className="w-16 h-16 mx-auto mb-4 bg-[#dc4c3e]/10 rounded-full flex items-center justify-center">
            <Mail className="h-8 w-8 text-[#dc4c3e]" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Check your email</h1>
          <p className="text-muted-foreground">
            {"We've sent you a confirmation link. Please check your email to verify your account."}
          </p>
        </div>

        <Link
          href="/auth/login"
          className="inline-block py-3 px-6 bg-[#dc4c3e] hover:bg-[#c53d31] text-white font-medium rounded-lg transition"
        >
          Back to login
        </Link>
      </div>
    </div>
  )
}
