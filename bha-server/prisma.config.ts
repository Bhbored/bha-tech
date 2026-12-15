import { existsSync } from 'node:fs'
import { loadEnvFile } from 'node:process'
import { defineConfig } from 'prisma/config'
import { databaseUrl } from './src/config/database'

const workspaceEnv = new URL('../.env', import.meta.url)
if (existsSync(workspaceEnv)) loadEnvFile(workspaceEnv)
const url = databaseUrl()
process.env.DATABASE_URL = url

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  engine: 'classic',
  datasource: { url },
})
