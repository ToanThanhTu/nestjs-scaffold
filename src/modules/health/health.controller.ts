import { Controller, Get } from '@nestjs/common'
import { ApiTags, ApiOperation } from '@nestjs/swagger'
import { SkipThrottle } from '@nestjs/throttler'
import { Keep } from '../../common/decorators/keep.decorator'

@ApiTags('health')
@Controller('health')
export class HealthController {
  private readonly startedAt = Date.now()

  @Get()
  @SkipThrottle()
  @Keep()
  @ApiOperation({ summary: 'Service health check' })
  check() {
    return {
      status: 'ok',
      service: process.env.npm_package_name ?? 'nestjs-scaffold',
      version: process.env.npm_package_version ?? '0.0.0',
      uptimeSeconds: Math.floor((Date.now() - this.startedAt) / 1000),
    }
  }
}
