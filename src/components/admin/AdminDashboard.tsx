import { useEffect, useMemo, useState } from 'react'
import { ErrorModal } from '@/components/feedback/ErrorModal'
import { LoadingHint } from '@/components/feedback/LoadingHint'
import { Link } from 'react-router-dom'
import { Building2, Landmark, Shield, Smartphone, Users } from 'lucide-react'
import { ActivityList } from '@/components/dashboard/ActivityList'
import { AdminFinancePanel } from '@/components/admin/AdminFinancePanel'
import { ClaimLookupPanel } from '@/components/admin/ClaimLookupPanel'
import { StaffSendPanel } from '@/components/admin/StaffSendPanel'
import { AdminEventsPanel } from '@/components/admin/AdminEventsPanel'
import { MerchantApplicationsPanel } from '@/components/admin/MerchantApplicationsPanel'
import { SinpeRefundQueue } from '@/components/admin/SinpeRefundQueue'
import { UnassignedDepositsPanel } from '@/components/admin/UnassignedDepositsPanel'
import { CashierDashboard } from '@/components/cashier/CashierDashboard'
import { StructuringDashboard } from '@/components/rwa/StructuringDashboard'
import { fetchAdminOverview } from '@/lib/admin/api'
import { fetchMerchantApplications } from '@/lib/merchantApplications'
import { readableError } from '@/lib/auth/readableError'
import { formatAmount } from '@/lib/stellar/useAccountBalances'
import { shortenPublicKey } from '@/lib/userDisplay'
import { stellarConfig } from '@/lib/stellar/config'
import { formatUsd } from '@/lib/rwa/format'
import type { AdminMerchantRow, PilotLedger, TokenTotals } from '@/types/admin'

export function AdminDashboard() {
  const [tab, setTab] = useState<
    | 'send'
    | 'cash'
    | 'finance'
    | 'events'
    | 'applications'
    | 'merchants'
    | 'customers'
    | 'pilot'
    | 'rwa'
    | 'sinpe'
  >('send')
  const [pendingApplications, setPendingApplications] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [overview, setOverview] = useState<Awaited<
    ReturnType<typeof fetchAdminOverview>
  > | null>(null)
  const [topUp, setTopUp] = useState<{ email: string; publicKey: string } | null>(
    null,
  )

  function openTopUp(email: string, publicKey: string) {
    setTopUp({ email, publicKey })
    setTab('send')
    setSelectedId(null)
  }

  useEffect(() => {
    let cancelled = false
    void fetchMerchantApplications()
      .then((rows) => {
        if (!cancelled) {
          setPendingApplications(
            rows.filter((row) => row.status === 'pending' || row.status === 'approving')
              .length,
          )
        }
      })
      .catch(() => undefined)
    void fetchAdminOverview()
      .then((next) => {
        if (!cancelled) {
          setOverview(next)
          setError(null)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(readableError(err))
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const selectedMerchant = overview?.merchants.find((row) => row.id === selectedId)
  const selectedCustomer = overview?.customers.find((row) => row.id === selectedId)

  const activityItems = useMemo(
    () => selectedCustomer?.payments ?? [],
    [selectedCustomer],
  )

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-app-accent">
          Super admin
        </p>
        <h1 className="mt-1 text-xl font-semibold">Distribuidor</h1>
        <p className="mt-1 break-all font-mono text-[11px] text-app-muted">
          {overview?.distributorPublicKey ?? '…'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <SummaryCard
          icon={Building2}
          label="Empresas"
          value={String(overview?.merchants.length ?? '—')}
        />
        <SummaryCard
          icon={Users}
          label="Clientes"
          value={String(overview?.customers.length ?? '—')}
        />
        <SummaryCard
          icon={Landmark}
          label="AUM RWA"
          value={overview ? formatUsd(overview.finance.rwaAumUsd) : '—'}
        />
        <SummaryCard
          icon={Shield}
          label="GMV USDC"
          value={overview ? formatUsd(overview.finance.merchantGmvUsdc) : '—'}
        />
      </div>

      {overview ? (
        <section className="rounded-[24px] bg-app-card p-4">
          <h2 className="text-sm font-semibold">Ventas de empresas por token</h2>
          <TokenList totals={overview.merchantSalesTotal} empty="Aún no hay ventas." />
        </section>
      ) : null}

      <div className="grid grid-cols-3 gap-2 min-[430px]:grid-cols-4 lg:grid-cols-6">
        <TabButton
          active={tab === 'send'}
          label="Recargar"
          onClick={() => {
            setTab('send')
            setSelectedId(null)
          }}
        />
        <TabButton
          active={tab === 'cash'}
          label="Efectivo"
          onClick={() => {
            setTab('cash')
            setSelectedId(null)
          }}
        />
        <TabButton
          active={tab === 'events'}
          label="Eventos"
          onClick={() => {
            setTab('events')
            setSelectedId(null)
          }}
        />
        <TabButton
          active={tab === 'finance'}
          label="Finanzas"
          onClick={() => {
            setTab('finance')
            setSelectedId(null)
          }}
        />
        <TabButton
          active={tab === 'applications'}
          label={
            pendingApplications > 0
              ? `Solicitudes (${pendingApplications})`
              : 'Solicitudes'
          }
          onClick={() => {
            setTab('applications')
            setSelectedId(null)
          }}
        />
        <TabButton
          active={tab === 'merchants'}
          label="Empresas"
          onClick={() => {
            setTab('merchants')
            setSelectedId(null)
          }}
        />
        <TabButton
          active={tab === 'customers'}
          label="Clientes"
          onClick={() => {
            setTab('customers')
            setSelectedId(null)
          }}
        />
        <TabButton
          active={tab === 'pilot'}
          label="Piloto"
          onClick={() => {
            setTab('pilot')
            setSelectedId(null)
          }}
        />
        <TabButton
          active={tab === 'rwa'}
          label="RWA"
          onClick={() => {
            setTab('rwa')
            setSelectedId(null)
          }}
        />
        <TabButton
          active={tab === 'sinpe'}
          label="SINPE"
          onClick={() => {
            setTab('sinpe')
            setSelectedId(null)
          }}
        />
      </div>

      {loading ? <LoadingHint label="Cargando panel…" /> : null}
      {error ? <ErrorModal message={error} onClose={() => setError(null)} /> : null}

      {tab === 'send' ? <StaffSendPanel preset={topUp} /> : null}

      {tab === 'cash' ? <CashierDashboard /> : null}

      {tab === 'events' ? <AdminEventsPanel /> : null}

      {tab === 'applications' ? (
        <MerchantApplicationsPanel onPendingCount={setPendingApplications} />
      ) : null}

      {tab === 'finance' && overview ? (
        <AdminFinancePanel finance={overview.finance} />
      ) : null}

      {tab === 'rwa' ? <StructuringDashboard /> : null}

      {tab === 'sinpe' ? (
        <div className="space-y-8">
          <p className="flex items-center gap-2 text-xs text-app-muted">
            <Smartphone className="h-4 w-4 text-app-accent" />
            Reclamos por referencia · correos sin cuenta · confirmación manual
          </p>
          <p className="flex items-center gap-2 text-xs text-app-muted">
            <Link className="underline" to="/admin/unassigned-deposits">
              /admin/unassigned-deposits
            </Link>
            <span>·</span>
            <Link className="underline" to="/admin/claim-lookup">
              /admin/claim-lookup
            </Link>
          </p>
          <SinpeRefundQueue />
          <UnassignedDepositsPanel />
          <ClaimLookupPanel />
        </div>
      ) : null}

      {tab === 'merchants' && overview ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {overview.merchants.length === 0 ? (
            <li className="col-span-full rounded-[24px] bg-app-card px-4 py-6 text-center text-sm text-app-muted">
              No hay empresas registradas.
            </li>
          ) : null}
          {overview.merchants.map((row) => (
            <li key={row.id}>
              <button
                type="button"
                onClick={() =>
                  setSelectedId((current) => (current === row.id ? null : row.id))
                }
                className={`w-full rounded-[24px] px-4 py-3 text-left ${
                  selectedId === row.id ? 'bg-app-card' : 'bg-app-chip'
                }`}
              >
                <p className="text-sm font-medium">{row.placeName || row.email}</p>
                <p className="mt-0.5 text-xs text-app-muted">{row.email}</p>
                <p className="mt-0.5 font-mono text-[11px] text-white/60">
                  {shortenPublicKey(row.publicKey)}
                </p>
                <p className="mt-2 text-[11px] text-white/75">
                  {row.receivedCount} pagos recibidos
                </p>
                <TokenList totals={row.sales} empty="Sin ventas todavía." compact />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {tab === 'pilot' && overview ? <PilotLedgerPanel pilot={overview.pilot} /> : null}

      {tab === 'customers' && overview ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {overview.customers.length === 0 ? (
            <li className="col-span-full rounded-[24px] bg-app-card px-4 py-6 text-center text-sm text-app-muted">
              No hay clientes registrados.
            </li>
          ) : null}
          {overview.customers.map((row) => (
            <li key={row.id}>
              <button
                type="button"
                onClick={() =>
                  setSelectedId((current) => (current === row.id ? null : row.id))
                }
                className={`w-full rounded-[24px] px-4 py-3 text-left ${
                  selectedId === row.id ? 'bg-app-card' : 'bg-app-chip'
                }`}
              >
                <p className="text-sm font-medium">{row.email}</p>
                <p className="mt-0.5 font-mono text-[11px] text-white/60">
                  {shortenPublicKey(row.publicKey)}
                </p>
                <p className="mt-1 text-[11px] text-white/75">
                  {row.payments.length} movimientos
                </p>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {selectedMerchant ? (
        <MerchantDetail row={selectedMerchant} onTopUp={openTopUp} />
      ) : null}

      {selectedCustomer ? (
        <div className="space-y-3">
          <section className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-app-card p-4">
            <div className="min-w-0">
              <p className="text-sm font-medium">{selectedCustomer.email}</p>
              <p className="mt-1 break-all font-mono text-[11px] text-app-muted">
                {selectedCustomer.publicKey}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openTopUp(selectedCustomer.email, selectedCustomer.publicKey)}
              className="rounded-2xl bg-app-accent px-3 py-2 text-sm font-medium text-white"
            >
              Recargar
            </button>
          </section>
          <ActivityList
            publicKey={selectedCustomer.publicKey}
            items={activityItems}
            loading={false}
            error={null}
          />
        </div>
      ) : null}
    </div>
  )
}

function PilotLedgerPanel({ pilot }: { pilot: PilotLedger }) {
  const started = pilot.startedAt
    ? new Date(pilot.startedAt).toLocaleString('es-CR', { timeZone: 'America/Costa_Rica' })
    : null

  return (
    <div className="space-y-4">
      <section className="rounded-[24px] bg-app-card p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-app-accent">
          Corte de saldo
        </p>
        <p className="mt-1 text-sm text-app-muted">
          {started
            ? `Cuentas con ROJOS o USDC al ${started}.`
            : 'Todavía no hay un corte de saldo guardado.'}
        </p>
        {pilot.funded.length === 0 ? (
          <p className="mt-3 text-sm text-app-muted">Ninguna cuenta tenía saldo en el corte.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {pilot.funded.map((row) => (
              <li key={row.publicKey} className="rounded-2xl bg-app-chip px-3 py-2">
                <p className="text-sm font-medium">
                  {row.email}
                  {row.guestDemo ? ' · demo' : ''}
                </p>
                <p className="mt-0.5 text-xs text-white/70">
                  {row.role} · {row.rojos} ROJOS · {row.usdc} USDC
                </p>
                <p className="mt-0.5 break-all font-mono text-[11px] text-white/50">
                  {row.publicKey}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-[24px] bg-app-card p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-app-accent">
          Cuentas nuevas
        </p>
        <p className="mt-1 text-sm text-app-muted">
          Altas desde el inicio de este piloto. El registro queda en la base y no se borra si la
          cuenta sigue existiendo.
        </p>
        {pilot.openings.length === 0 ? (
          <p className="mt-3 text-sm text-app-muted">Todavía no hay cuentas nuevas.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {pilot.openings.map((row) => (
              <li key={`${row.publicKey}-${row.createdAt}`} className="rounded-2xl bg-app-chip px-3 py-2">
                <p className="text-sm font-medium">
                  {row.email}
                  {row.guestDemo ? ' · demo' : ''}
                </p>
                <p className="mt-0.5 text-xs text-white/70">
                  {row.role} ·{' '}
                  {new Date(row.createdAt).toLocaleString('es-CR', {
                    timeZone: 'America/Costa_Rica',
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function MerchantDetail({
  row,
  onTopUp,
}: {
  row: AdminMerchantRow
  onTopUp: (email: string, publicKey: string) => void
}) {
  return (
    <section className="rounded-[24px] bg-app-card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-app-accent">
        Empresa
      </p>
      <h2 className="mt-1 text-lg font-semibold">{row.placeName || row.email}</h2>
      <p className="mt-1 text-sm text-white/80">{row.email}</p>
      <p className="mt-1 break-all font-mono text-[11px] text-app-muted">
        {row.publicKey}
      </p>
      <button
        type="button"
        onClick={() => onTopUp(row.email, row.publicKey)}
        className="mt-3 rounded-2xl bg-app-accent px-3 py-2 text-sm font-medium text-white"
      >
        Recargar
      </button>
      <h3 className="mt-4 text-sm font-semibold">Ventas por token</h3>
      <TokenList totals={row.sales} empty="Esta empresa aún no ha recibido pagos." />
    </section>
  )
}

function TokenList({
  totals,
  empty,
  compact,
}: {
  totals: TokenTotals
  empty: string
  compact?: boolean
}) {
  const ordered = saleTokenOrder(totals)
  const hasAny = ordered.some((asset) => Number(totals[asset] ?? '0') > 0)
  if (!hasAny && ordered.length === 0) {
    return (
      <p className={`text-app-muted ${compact ? 'mt-1 text-[11px]' : 'mt-2 text-sm'}`}>
        {empty}
      </p>
    )
  }
  return (
    <ul className={compact ? 'mt-1 space-y-0.5' : 'mt-2 space-y-1'}>
      {ordered.map((asset) => (
        <li
          key={asset}
          className={`flex justify-between tabular-nums ${
            compact ? 'text-[11px] text-white/80' : 'text-sm'
          }`}
        >
          <span>{asset}</span>
          <span>{formatAmount(totals[asset] ?? '0')}</span>
        </li>
      ))}
    </ul>
  )
}

function saleTokenOrder(totals: TokenTotals): string[] {
  const preferred = ['XLM', 'USDC', stellarConfig.loyalty.code]
  const extra = Object.keys(totals).filter(
    (asset) => !preferred.includes(asset),
  )
  return [...preferred, ...extra]
}

function SummaryCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Shield
  label: string
  value: string
}) {
  return (
    <div className="rounded-[20px] bg-app-card p-4">
      <Icon className="h-4 w-4 text-app-accent" />
      <p className="mt-2 min-w-0 text-[clamp(1rem,4.2vw,1.5rem)] font-semibold leading-tight tracking-tight tabular-nums [overflow-wrap:anywhere]">
        {value}
      </p>
      <p className="text-xs text-app-muted">{label}</p>
    </div>
  )
}

function TabButton({
  active,
  label,
  onClick,
}: {
  active: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl px-2 py-2.5 text-center text-xs font-medium leading-tight min-[430px]:text-sm ${
        active ? 'bg-app-accent text-white' : 'bg-app-chip text-white/75'
      }`}
    >
      {label}
    </button>
  )
}
