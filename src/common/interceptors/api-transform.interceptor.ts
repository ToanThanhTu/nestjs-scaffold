import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { type Observable, map } from 'rxjs'
import { KEEP_KEY } from '../decorators/keep.decorator'

interface WrappedResponse<T> {
  statusCode: number
  data: T
  message: string
}

@Injectable()
export class ApiTransformInterceptor<T>
  implements NestInterceptor<T, T | WrappedResponse<T>>
{
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<T | WrappedResponse<T>> {
    const keep = this.reflector.get<boolean>(KEEP_KEY, context.getHandler())
    return next.handle().pipe(
      map((data) => {
        if (keep) return data
        return {
          statusCode: 200,
          data,
          message: 'success',
        }
      }),
    )
  }
}
