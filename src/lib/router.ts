import { useCallback, useEffect, useState } from "react"

export type AppRoute = "/" | "/projects"

export function normalizeRoute(pathname: string): AppRoute {
  const cleaned = pathname.replace(/\/+$/, "") || "/"
  return cleaned === "/projects" ? "/projects" : "/"
}

interface NavigateEventDetail {
  path: AppRoute
  hashId?: string
}

const NAVIGATE_EVENT = "app:navigate"

export function navigate(to: AppRoute, hashId?: string) {
  if (typeof window === "undefined") return

  const current = normalizeRoute(window.location.pathname)
  if (current !== to) {
    window.history.pushState({}, "", to)
  }

  window.dispatchEvent(
    new CustomEvent<NavigateEventDetail>(NAVIGATE_EVENT, {
      detail: { path: to, hashId },
    })
  )
}

export function useRoute() {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== "undefined" ? normalizeRoute(window.location.pathname) : "/"
  )
  const [pendingHash, setPendingHash] = useState<string | null>(null)

  useEffect(() => {
    const handlePopState = () => {
      setRoute(normalizeRoute(window.location.pathname))
      setPendingHash(null)
    }

    const handleNavigate = (e: Event) => {
      const detail = (e as CustomEvent<NavigateEventDetail>).detail
      setRoute(detail.path)
      setPendingHash(detail.hashId ?? null)
    }

    window.addEventListener("popstate", handlePopState)
    window.addEventListener(NAVIGATE_EVENT, handleNavigate)
    return () => {
      window.removeEventListener("popstate", handlePopState)
      window.removeEventListener(NAVIGATE_EVENT, handleNavigate)
    }
  }, [])

  const clearPendingHash = useCallback(() => {
    setPendingHash(null)
  }, [])

  return {
    route,
    pendingHash,
    clearPendingHash,
  }
}
