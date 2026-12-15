export function databaseUrl() {
  return process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/bha?schema=public'
}
