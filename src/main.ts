import 'reflect-metadata'
import { NestFactory, Reflector } from '@nestjs/core'
import { ValidationPipe, Logger } from '@nestjs/common'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import helmet from 'helmet'
import { AppModule } from './app.module'
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter'
import { ApiTransformInterceptor } from './common/interceptors/api-transform.interceptor'
import { config } from './config/configuration'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  const logger = new Logger('Bootstrap')

  app.use(helmet())
  app.enableCors({ origin: config.ALLOWED_ORIGIN })
  app.setGlobalPrefix('api')

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  )
  app.useGlobalFilters(new AllExceptionsFilter())
  app.useGlobalInterceptors(new ApiTransformInterceptor(app.get(Reflector)))

  const swaggerConfig = new DocumentBuilder()
    .setTitle('nestjs-scaffold')
    .setDescription('Bare NestJS 11 scaffold')
    .setVersion(process.env.npm_package_version ?? '0.0.0')
    .addBearerAuth()
    .build()
  const document = SwaggerModule.createDocument(app, swaggerConfig)
  SwaggerModule.setup('api/docs', app, document)

  app.enableShutdownHooks()

  await app.listen(config.PORT)
  logger.log(`Listening on :${config.PORT} (${config.NODE_ENV})`)
  logger.log(`Swagger: http://localhost:${config.PORT}/api/docs`)
}

void bootstrap()
