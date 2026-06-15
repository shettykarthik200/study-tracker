import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { Location } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

type LoginRouteState = {
  from?: Location
}

export function LoginPage() {
  const { loading, loginWithGoogle, user } = useAuth()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const routeState = location.state as LoginRouteState | null
  const redirectTo = routeState?.from?.pathname ?? '/'

  const handleLogin = async () => {
    setError(null)
    setIsSubmitting(true)

    try {
      await loginWithGoogle()
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : 'Unable to sign in with Google.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!loading && user) {
    return <Navigate to={redirectTo} replace />
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900">
      <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl items-center">
        <div className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-cyan-700">
              Six month interview preparation
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-normal text-slate-950 sm:text-5xl">
              Track the daily work that compounds into readiness.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
              Log DSA practice, system design, AI topics, revision hours, and
              notes in one place.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <div>
              <h2 className="text-2xl font-semibold text-slate-950">
                Sign in
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Use your Google account to access your private tracker.
              </p>
            </div>

            {error ? (
              <div className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleLogin}
              disabled={loading || isSubmitting}
              className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Opening Google...' : 'Continue with Google'}
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
