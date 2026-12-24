import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { eventRateCrcPerUsdc, formatEventRate, usdcEventEnabled } from '@/lib/fx/eventRate'

function faqs() {
  const rateLabel = `₡${formatEventRate(eventRateCrcPerUsdc())}`
  return [
  {
    q: '¿Qué es el saldo del evento?',
    a: 'Es el dinero con el que pides en la barra. No hace falta una billetera ni una clave.',
  },
  {
    q: '¿Cómo funciona el dólar?',
    a: usdcEventEnabled()
      ? `El saldo se guarda en dólares (USDC) a ${rateLabel} por dólar. Esa tasa queda fija durante la noche del evento: es la misma al recargar, al comprar y al devolver. Lo que no gastes vuelve en colones a la tasa con la que compraste, no a una tasa nueva del día siguiente. Puedes pedirlo en Inicio, en Reembolsar por SINPE, mientras el evento sigue abierto.`
      : 'En este evento el saldo no está en dólares. Se usa el saldo del evento en colones.',
  },
  {
    q: '¿Cómo agrego dinero?',
    a: 'En Inicio pulsa Agregar dinero. Puedes usar SINPE Móvil, efectivo en un stand o agregar dólares.',
  },
  {
    q: '¿El evento ya terminó? ¿Cómo recupero el saldo?',
    a: usdcEventEnabled()
      ? `Sí. En Inicio pulsa Reembolsar por SINPE. El saldo que no gastaste vuelve en colones a la misma tasa con la que lo compraste, ${rateLabel} por dólar. Esa tasa no cambia durante la noche del evento. Escribe el teléfono de 8 dígitos y pulsa Confirmar reembolso.`
      : 'Sí. Si te quedó saldo y necesitas el reembolso por SINPE, en Inicio pulsa Reembolsar por SINPE. Escribe el teléfono de 8 dígitos donde quieres recibir el dinero y pulsa Confirmar reembolso. Paridad ₡1,000 = 1 ROJO. El dinero llega por SINPE Móvil a ese número.',
  },
  {
    q: '¿Cómo ordeno?',
    a: 'En Evento eliges la barra, sumas lo que quieres y pulsas Pagar y ordenar. El pago sale de tu saldo. PartyPay cubre la comisión de red.',
  },
  {
    q: '¿Cómo sé si mi pedido está listo?',
    a: 'En Evento, debajo de los productos, ves tus pedidos. Si está listo, muestra el QR en la barra.',
  },
  {
    q: '¿Qué significa recogido?',
    a: 'El pedido ya te lo entregaron. Queda en Recogidos para que lo veas después.',
  },
  {
    q: '¿Cómo pago con QR?',
    a: 'En Inicio, el icono de arriba a la derecha abre la cámara. Apunta al código del local y confirma el monto.',
  },
]
}

export function CustomerFaq() {
  const [open, setOpen] = useState<number | null>(0)
  const items = faqs()

  return (
    <section className="space-y-3">
      <h2 className="text-[17px] font-semibold">Preguntas frecuentes</h2>
      <ul className="space-y-2">
        {items.map((item, index) => {
          const isOpen = open === index
          return (
            <li key={item.q} className="overflow-hidden rounded-[20px] bg-app-card">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left"
              >
                <span className="text-base font-medium">{item.q}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-app-muted transition-transform ${
                    isOpen ? 'rotate-180 text-app-accent' : ''
                  }`}
                />
              </button>
              {isOpen ? (
                <p className="border-t border-white/5 px-4 pb-4 pt-3 text-sm leading-relaxed text-white/75">
                  {item.a}
                </p>
              ) : null}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
