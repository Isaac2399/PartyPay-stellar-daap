type InstallChoice = {
  outcome: 'accepted' | 'dismissed'
  platform: string
}

export type HomeInstallPrompt = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<InstallChoice>
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches
}

export function isIos(): boolean {
  if (typeof navigator === 'undefined') {
    return false
  }
  const ua = navigator.userAgent
  return (
    /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

export function isMobile(): boolean {
  if (typeof navigator === 'undefined') {
    return false
  }
  return isIos() || /android/i.test(navigator.userAgent)
}
