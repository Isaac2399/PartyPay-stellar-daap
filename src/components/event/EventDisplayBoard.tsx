import { useEffect, useRef, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { ErrorModal } from '@/components/feedback/ErrorModal'
import { LoadingHint } from '@/components/feedback/LoadingHint'
import { fetchEventBoard, fetchScreenAsset } from '@/lib/events/api'
import type {
  EventBoardOrder,
  EventBoardScreen,
  EventScreenPlayback,
  EventSponsorLogo,
  EventVenue,
} from '@/types/event'

const EMPTY_SCREEN: EventBoardScreen = { sponsors: [], playback: null }
const QR_OPEN_URL = 'https://partypay-stellar-daap.vercel.app/api/events/qr-open'

export function EventDisplayBoard({ merchantId }: { merchantId: string }) {
  const [venue, setVenue] = useState<EventVenue | null>(null)
  const [preparing, setPreparing] = useState<EventBoardOrder[]>([])
  const [ready, setReady] = useState<EventBoardOrder[]>([])
  const [screen, setScreen] = useState<EventBoardScreen>(EMPTY_SCREEN)
  const [asset, setAsset] = useState<{
    id: string
    title: string
    kind: 'image' | 'video'
    src: string
  } | null>(null)
  const [sound, setSound] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setSound(window.localStorage.getItem('event-display-sound') === '1')
  }, [])

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement != null)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const board = await fetchEventBoard(merchantId)
        if (cancelled) {
          return
        }
        setVenue(board.venue)
        setPreparing(board.preparing)
        setReady(board.ready)
        const next = board.screen ?? EMPTY_SCREEN
        setScreen((current) => (sameScreen(current, next) ? current : next))
        setError(null)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'No se pudo cargar la pantalla')
        }
      }
    }

    void load()
    const id = window.setInterval(() => void load(), 3000)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [merchantId])

  const playback = screen.playback

  useEffect(() => {
    if (!playback) {
      return
    }
    let cancelled = false
    void fetchScreenAsset(merchantId, playback.id)
      .then((next) => {
        if (!cancelled) {
          setAsset(next)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAsset(null)
        }
      })
    return () => {
      cancelled = true
    }
  }, [merchantId, playback])

  const live = playback && asset && asset.id === playback.id ? asset : null

  return (
    <div className="event-board relative flex h-dvh flex-col overflow-hidden bg-white px-[2.2vw] py-[1.6vh] text-neutral-950">
      <header className="relative z-10 mb-[1.2vh] flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[clamp(0.85rem,1.3vw,1.35rem)] uppercase tracking-[0.18em] text-neutral-500">
            Pedidos · {venue?.pickupLabel ?? 'Barra'}
          </p>
          <h1 className="mt-1 break-words text-[clamp(2rem,3.6vw,4.25rem)] font-semibold leading-none tracking-tight">
            {venue?.title ?? 'Evento'}
          </h1>
          <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-full bg-neutral-900/5 px-3 py-1.5 text-xs text-neutral-700 2xl:text-sm"
            onClick={() => {
              if (document.fullscreenElement) {
                void document.exitFullscreen()
                return
              }
              void document.documentElement.requestFullscreen()
            }}
          >
            {fullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          </button>
          <button
            type="button"
            className="rounded-full bg-neutral-900/5 px-3 py-1.5 text-xs text-neutral-700 2xl:text-sm"
            onClick={() => {
              setSound((current) => {
                const next = !current
                window.localStorage.setItem('event-display-sound', next ? '1' : '0')
                return next
              })
            }}
          >
            {sound ? 'Sonido activo' : 'Activar sonido'}
          </button>
          </div>
        </div>
      </header>

      {!venue && !error ? (
        <LoadingHint tone="light" label="Cargando la pantalla…" />
      ) : null}
      {error ? <ErrorModal message={error} onClose={() => setError(null)} /> : null}

      <div className="relative z-10 flex min-h-0 min-w-0 flex-1 flex-col gap-[1.4vh] overflow-hidden">
        <OrderRushPromo />
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-[1.6vw] overflow-hidden md:grid-cols-2">
          <BoardColumn
            title="En cola"
            hint="Se está preparando"
            empty="Ningún pedido en cola"
            orders={preparing}
            tone="muted"
          />
          <BoardColumn
            title="Listos para recoger"
            hint="Pasa a la barra con tu número"
            empty="Ningún pedido listo"
            orders={ready}
            tone="ready"
          />
        </div>
      </div>

      {screen.sponsors.length > 0 ? <SponsorBand sponsors={screen.sponsors} /> : null}

      {playback ? (
        <PlaybackStage
          playback={playback}
          asset={live}
          sound={sound}
          preparing={preparing}
          ready={ready}
        />
      ) : null}
    </div>
  )
}

function SponsorBand({ sponsors }: { sponsors: EventSponsorLogo[] }) {
  const [index, setIndex] = useState(0)
  const signature = sponsors.map((sponsor) => sponsor.id).join('|')

  useEffect(() => {
    setIndex(0)
  }, [signature])

  useEffect(() => {
    if (sponsors.length < 2) {
      return
    }
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % sponsors.length)
    }, 4500)
    return () => window.clearInterval(id)
  }, [signature, sponsors.length])

  const featured = sponsors[index] ?? sponsors[0]

  return (
    <section
      className="relative z-10 mt-6 shrink-0 border-t border-neutral-200 pt-4"
      aria-label="Patrocinadores"
    >
      <p className="text-xs uppercase tracking-[0.22em] text-neutral-500 2xl:text-sm">
        Patrocinadores
      </p>
      <div className="relative mt-3 h-40 sm:h-52 2xl:h-64">
        {sponsors.map((sponsor) => (
          <img
            key={sponsor.id}
            src={sponsor.logo}
            alt={sponsor.name}
            className={`absolute inset-0 m-auto max-h-full max-w-[min(80%,36rem)] bg-white object-contain transition-opacity duration-700 ${
              sponsor.id === featured?.id ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
      </div>
      <SponsorMarquee sponsors={sponsors} />
    </section>
  )
}

function SponsorMarquee({ sponsors }: { sponsors: EventSponsorLogo[] }) {
  const frameRef = useRef<HTMLDivElement>(null)
  const sampleRef = useRef<HTMLDivElement>(null)
  const [repeat, setRepeat] = useState(4)
  const [duration, setDuration] = useState(24)
  const signature = sponsors.map((sponsor) => sponsor.id).join('|')

  useEffect(() => {
    const frame = frameRef.current
    const sample = sampleRef.current
    if (!frame || !sample) {
      return
    }

    const fit = () => {
      const sampleWidth = sample.getBoundingClientRect().width
      const frameWidth = frame.clientWidth
      if (sampleWidth < 1 || frameWidth < 1) {
        return
      }
      const nextRepeat = Math.max(1, Math.ceil(frameWidth / sampleWidth))
      const nextDuration = Math.max(16, Math.round((sampleWidth * nextRepeat) / 90))
      setRepeat((current) => (current === nextRepeat ? current : nextRepeat))
      setDuration((current) => (current === nextDuration ? current : nextDuration))
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [signature])

  const sequence = Array.from({ length: repeat }, () => sponsors).flat()
  const track = [...sequence, ...sequence]

  return (
    <div
      ref={frameRef}
      className="relative left-1/2 mt-4 w-screen -translate-x-1/2 overflow-hidden"
    >
      <div ref={sampleRef} aria-hidden className="pointer-events-none absolute flex w-max opacity-0">
        {sponsors.map((sponsor) => (
          <SponsorTile key={sponsor.id} sponsor={sponsor} />
        ))}
      </div>
      <div
        className="sponsor-pass flex w-max items-center"
        style={{ animationDuration: `${duration}s` }}
      >
        {track.map((sponsor, position) => (
          <SponsorTile key={`${sponsor.id}-${position}`} sponsor={sponsor} />
        ))}
      </div>
    </div>
  )
}

function SponsorTile({ sponsor }: { sponsor: EventSponsorLogo }) {
  return (
    <img
      src={sponsor.logo}
      alt=""
      className="mx-8 h-24 w-64 shrink-0 bg-white object-contain 2xl:mx-10 2xl:h-32 2xl:w-80"
    />
  )
}

function PlaybackStage({
  playback,
  asset,
  sound,
  preparing,
  ready,
}: {
  playback: EventScreenPlayback
  asset: { id: string; kind: 'image' | 'video'; src: string } | null
  sound: boolean
  preparing: EventBoardOrder[]
  ready: EventBoardOrder[]
}) {
  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-black">
      <p className="px-[2vw] pt-[1.4vh] text-[clamp(0.85rem,1.3vw,1.35rem)] uppercase tracking-[0.22em] text-white/50">
        {playback.title}
      </p>
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-6 py-4">
        {asset?.kind === 'video' ? (
          <ScreenVideo key={asset.id} src={asset.src} sound={sound} />
        ) : asset ? (
          <img src={asset.src} alt={playback.title} className="max-h-full max-w-full object-contain" />
        ) : (
          <LoadingHint tone="onDark" label="Cargando el video…" />
        )}
      </div>
      <OrderRushPromo layout="bar" />
      <div className="flex gap-8 overflow-x-auto bg-black/80 px-[2vw] py-[1.4vh] text-[clamp(2rem,4.2vw,4.5rem)] font-semibold">
        <span className="shrink-0 text-white/50">En cola</span>
        {preparing.length === 0 ? (
          <span className="shrink-0 text-white/30">—</span>
        ) : (
          preparing.map((order) => (
            <span key={`p-${order.orderNumber}`} className="shrink-0 tabular-nums">
              #{order.orderNumber}
            </span>
          ))
        )}
        <span className="shrink-0 text-app-accent">Listos para recoger</span>
        {ready.length === 0 ? (
          <span className="shrink-0 text-white/30">—</span>
        ) : (
          ready.map((order) => (
            <span key={`r-${order.orderNumber}`} className="shrink-0 tabular-nums text-app-accent">
              #{order.orderNumber}
            </span>
          ))
        )}
      </div>
    </div>
  )
}

function ScreenVideo({ src, sound }: { src: string; sound: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const node = videoRef.current
    if (!node) {
      return
    }
    node.muted = !sound
    void node.play().catch(() => {
      node.muted = true
      void node.play().catch(() => undefined)
    })
  }, [src, sound])

  return (
    <video
      ref={videoRef}
      className="max-h-full max-w-full"
      src={src}
      autoPlay
      loop
      playsInline
      muted={!sound}
    />
  )
}

const RUSH_STEPS = ['Inicia sesión', 'Recarga', 'Pide sin hacer fila']

function OrderRushPromo({ layout = 'panel' }: { layout?: 'panel' | 'bar' }) {
  const [step, setStep] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      setStep((current) => (current + 1) % RUSH_STEPS.length)
    }, 2200)
    return () => window.clearInterval(id)
  }, [])

  const bar = layout === 'bar'

  return (
    <a
      href={QR_OPEN_URL}
      className={`beer-promo relative z-10 flex min-w-0 items-center text-white ${
        bar
          ? 'gap-[2vw] px-[2vw] py-[1.2vh]'
          : 'shrink-0 gap-[2.4vw] rounded-[2rem] px-[2.2vw] py-[1.8vh]'
      }`}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-[clamp(0.9rem,1.45vw,1.7rem)] font-semibold uppercase tracking-[0.22em] text-[#5ee0b5]">
          Cupos limitados
        </span>
        <span
          className={`mt-[0.4vh] block font-extrabold uppercase leading-[0.92] tracking-tight ${
            bar
              ? 'text-[clamp(1.8rem,3.4vw,4rem)]'
              : 'text-[clamp(2.6rem,4.8vw,6.25rem)]'
          }`}
        >
          ¿Quieres pedir birra <span className="beer-glow text-[#5ee0b5]">más rápido?</span>
        </span>
        <span
          className={`mt-[0.6vh] block text-white/80 ${
            bar
              ? 'text-[clamp(1.05rem,1.8vw,2rem)]'
              : 'text-[clamp(1.35rem,2.4vw,2.75rem)]'
          }`}
        >
          Acércate a la barra para más información
        </span>
        <span className="mt-[1vh] flex flex-wrap items-center gap-[0.6vw]" aria-live="polite">
          {RUSH_STEPS.map((label, index) => (
            <span
              key={label}
              className={`rounded-full px-[0.9vw] py-[0.55vh] text-[clamp(1rem,1.7vw,1.9rem)] font-semibold uppercase tracking-wide ${
                index === step ? 'bg-[#5ee0b5] text-neutral-950' : 'bg-white/10 text-white/55'
              }`}
            >
              {index + 1}. {label}
            </span>
          ))}
        </span>
      </span>
      <span className="beer-qr shrink-0">
        <span className="beer-ring" aria-hidden />
        <span className="beer-ring beer-ring-late" aria-hidden />
        <span className="relative rounded-2xl bg-white p-[0.45vw]">
          <QRCodeSVG
            value={QR_OPEN_URL}
            size={512}
            level="M"
            bgColor="#ffffff"
            fgColor="#171717"
            style={{
              width: bar ? 'min(20vh, 18vw)' : 'min(28vh, 22vw)',
              height: 'auto',
            }}
          />
        </span>
        <span className="beer-bob mt-[0.6vh] block text-center text-[clamp(0.85rem,1.4vw,1.55rem)] font-bold uppercase tracking-[0.18em] text-[#5ee0b5]">
          Escanea
        </span>
      </span>
    </a>
  )
}

function BoardColumn({
  title,
  hint,
  empty,
  orders,
  tone,
}: {
  title: string
  hint: string
  empty: string
  orders: EventBoardOrder[]
  tone: 'muted' | 'ready'
}) {
  return (
    <section className="event-column relative z-10 min-h-0 min-w-0 overflow-x-hidden overflow-y-auto border-t border-neutral-200 pt-[1vh]">
      <h2
        className={`text-[clamp(2.1rem,3.8vw,4.5rem)] font-semibold leading-none tracking-tight ${
          tone === 'ready' ? 'text-app-accent' : 'text-neutral-950'
        }`}
      >
        {title}
      </h2>
      <p className="mb-[1.2vh] mt-[0.5vh] text-[clamp(1rem,1.6vw,1.85rem)] text-neutral-500">{hint}</p>
      {orders.length === 0 ? (
        <p className="text-[clamp(1.25rem,2vw,2.25rem)] text-neutral-400">{empty}</p>
      ) : (
        <div className="grid grid-cols-2 gap-[1vw]">
          {orders.map((order) => (
            <div
              key={`${order.status}-${order.orderNumber}-${order.createdAt}`}
              className={`relative z-10 rounded-3xl border px-[0.6vw] py-[1.4vh] text-center ${
                tone === 'ready'
                  ? 'border-app-accent/40 bg-[#f4fbf8]'
                  : 'border-neutral-200 bg-neutral-50'
              }`}
            >
              <p className="text-[clamp(5rem,11vh,11rem)] font-semibold leading-none tracking-tight tabular-nums">
                #{order.orderNumber}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function sameScreen(current: EventBoardScreen, next: EventBoardScreen): boolean {
  if (current.sponsors.length !== next.sponsors.length) {
    return false
  }
  for (let i = 0; i < current.sponsors.length; i += 1) {
    if (
      current.sponsors[i]?.id !== next.sponsors[i]?.id ||
      current.sponsors[i]?.name !== next.sponsors[i]?.name ||
      current.sponsors[i]?.logo !== next.sponsors[i]?.logo
    ) {
      return false
    }
  }
  const a = current.playback
  const b = next.playback
  if (!a && !b) {
    return true
  }
  return Boolean(a && b && a.id === b.id && a.until === b.until && a.kind === b.kind)
}
