import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { LoadingHint } from '@/components/feedback/LoadingHint'
import { GuestDemoBanner } from '@/components/guestDemo/GuestDemoBanner'
import { BottomNav, SideNav } from '@/components/navigation/BottomNav'
import { useAuth } from '@/lib/auth/AuthContext'
import { usdcEventEnabled } from '@/lib/fx/eventRate'
import { loadEventRate } from '@/lib/fx/loadEventRate'

export function AppShell() {
  const { user, isGuestDemo } = useAuth()
  const location = useLocation()
  const needsRate = usdcEventEnabled()
  const [retry, setRetry] = useState(0)
  const [rateState, setRateState] = useState<'loading' | 'ready' | 'error'>(
    needsRate ? 'loading' : 'ready',
  )

  useEffect(() => {
    if (!needsRate) {
      return
    }
    let cancelled = false
    loadEventRate()
      .then(() => {
        if (!cancelled) {
          setRateState('ready')
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRateState('error')
        }
      })
    return () => {
      cancelled = true
    }
  }, [needsRate, retry])

  if (!user) {
    return null
  }

  if (needsRate && rateState !== 'ready') {
    return (
      <div className="grid min-h-dvh place-items-center px-6 text-white">
        {rateState === 'error' ? (
          <button
            type="button"
            className="rounded-full bg-app-accent px-4 py-2 text-sm font-medium"
            onClick={() => {
              setRateState('loading')
              setRetry((value) => value + 1)
            }}
          >
            No se pudo leer el tipo de cambio. Reintentar
          </button>
        ) : (
          <LoadingHint label="Leyendo el tipo de cambio" />
        )}
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-transparent text-white">
      {isGuestDemo ? <GuestDemoBanner /> : null}
      <SideNav />
      <div className="flex min-h-dvh min-w-0 flex-col lg:pl-60">
        <main
          className="app-scroll app-surface app-main mx-auto w-full min-w-0 max-w-md flex-1 px-4 min-[380px]:px-5 sm:max-w-2xl sm:px-6 lg:max-w-5xl lg:px-10"
          style={{
            paddingTop: isGuestDemo
              ? 'max(4.75rem, calc(env(safe-area-inset-top) + 3.5rem))'
              : 'max(1rem, env(safe-area-inset-top))',
          }}
        >
          <div key={location.pathname} className="app-page min-w-0 lg:pt-6">
            <Outlet />
          </div>
        </main>
        <BottomNav />
      </div>
    </div>
  )
}
