import { loadLocalEnv } from '../server/loadLocalEnv.js'

loadLocalEnv()
const directUrl = process.env.DATABASE_URL_UNPOOLED?.trim()
if (directUrl) {
  process.env.DATABASE_URL = directUrl
}

const { migrateEventsToPostgres } = await import('../server/db/migrateEvents.js')
const { MigrationStopped } = await import('../server/db/migrateKv.js')

const result = await migrateEventsToPostgres().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'El pase falló'
  console.error(message)
  if (!(error instanceof MigrationStopped)) {
    console.error(error)
  }
  process.exit(1)
})

console.log(
  `Pase de la carta desde ${result.source}: ${result.products} productos, ${result.orders} pedidos. El próximo arranque lee Postgres para el evento.`,
)
