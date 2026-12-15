import { createApp } from './app'
import { prisma } from './repositories/database'

const port = Number(process.env.PORT ?? 4300)
await prisma.$connect()
const server = createApp().listen(port, process.env.HOST ?? '127.0.0.1', () => {
  console.info('BHA Tech API listening on port', port)
})

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => server.close(() => void prisma.$disconnect()))
}
