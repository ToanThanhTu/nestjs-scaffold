import { SetMetadata } from '@nestjs/common'

export const KEEP_KEY = 'keep-response'

/**
 * Opts an endpoint out of the global ApiTransformInterceptor response wrapper.
 * Use for raw responses like streams, redirects, file downloads, health checks.
 */
export const Keep = () => SetMetadata(KEEP_KEY, true)
