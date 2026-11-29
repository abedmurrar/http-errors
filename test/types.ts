// The hand-written index.d.ts and the implementation's types must describe
// the same module: each is assignable to the other.
import createError = require('..')
import type {
  CreateHttpError,
  CreateHttpErrorModule,
  HttpError,
  HttpErrorConstructor,
  IsHttpError,
  NamedConstructors,
  UnknownError
} from '../src/index'

const declared: CreateHttpErrorModule = createError
const implemented: typeof createError = null as unknown as CreateHttpErrorModule
void declared
void implemented

const e1: HttpError<404> = {} as createError.HttpError<404>
const e2: createError.HttpError<404> = {} as HttpError<404>
const c1: HttpErrorConstructor<404> = {} as createError.HttpErrorConstructor<404>
const c2: createError.HttpErrorConstructor<404> = {} as HttpErrorConstructor<404>
const f1: CreateHttpError = {} as createError.CreateHttpError
const f2: createError.CreateHttpError = {} as CreateHttpError
const i1: IsHttpError = {} as createError.IsHttpError
const i2: createError.IsHttpError = {} as IsHttpError
const n1: NamedConstructors = {} as createError.NamedConstructors
const n2: createError.NamedConstructors = {} as NamedConstructors
const u1: UnknownError = {} as createError.UnknownError
const u2: createError.UnknownError = {} as UnknownError
void [e1, e2, c1, c2, f1, f2, i1, i2, n1, n2, u1, u2]

// what @types/http-errors users write
const notFound: createError.HttpError<404> = createError(404, 'This video does not exist!')
const wrapped: createError.HttpError = createError(500, new Error('boom'), { expose: false })
const plain: createError.HttpError = createError('message', { id: 1 })
const made: createError.HttpError<404> = new createError.NotFound()
const called: createError.HttpError<500> = createError.InternalServerError('down')
const byCode: createError.HttpError<511> = new createError['511']()
const status: number = wrapped.status
const expose: boolean = plain.expose
const headers: { [key: string]: string } | undefined = notFound.headers
void [made, called, byCode, status, expose, headers]

const value: unknown = notFound
if (createError.isHttpError(value)) {
  const code: number = value.statusCode
  void code
}

// @ts-expect-error extra properties are unknown, not any
const id: number = plain.id
void id
// @ts-expect-error the status is a number
createError('404', 'Not Found', 1)
// @ts-expect-error 418 is ImATeapot
const teapot: createError.HttpError<404> = new createError.ImATeapot()
void teapot
