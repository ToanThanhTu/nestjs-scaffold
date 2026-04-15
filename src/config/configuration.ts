import * as z from 'zod'
import { configSchema, type AppConfig } from './config.schema'

const parsed = configSchema.safeParse(process.env)
if (!parsed.success) {
  console.error('Invalid environment variables:')
  console.error(z.treeifyError(parsed.error))
  process.exit(1)
}

export const config: AppConfig = parsed.data
