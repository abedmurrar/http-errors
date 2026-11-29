# http-errors

[![CI][ci-image]][ci-url]

Create HTTP errors for Express, Koa, Connect, etc. with ease.

## This fork

This is [abedmurrar/http-errors](https://github.com/abedmurrar/http-errors),
a fork of [jshttp/http-errors](https://github.com/jshttp/http-errors) used
by [abedmurrar/express](https://github.com/abedmurrar/express). It behaves
exactly as http-errors 2.0.1 does, for every input (a property test checks
the errors, constructors and deprecation warnings against the npm
package), and differs only in how it is built:

  * strict TypeScript in `src/`, compiled to CommonJS (never ESM-only), with
    a hand-written `index.d.ts`
  * Node.js 22 or newer
  * two dependencies, depd and statuses: `inherits` and `setprototypeof`
    are replaced by `util.inherits` and `Object.setPrototypeOf` (which is
    what they return in Node.js), and `toidentifier`'s function is ported
    in, with credit to its author, Douglas Christopher Wilson (MIT)
  * tests on `node:test`, with 100% coverage, and a benchmark against 2.0.1

`index.d.ts` has the shape of `@types/http-errors` 2.0, with two
differences: properties beyond the ones listed are `unknown`, not `any`,
and the 511 constructor is `NetworkAuthenticationRequired`, the name this
module exports (`@types/http-errors` has `NetworkAuthenticationRequire`).

It is not published to npm: abedmurrar/express vendors it.

## Install

This is a [Node.js](https://nodejs.org/en/) module available through the
[npm registry](https://www.npmjs.com/). Installation is done using the
[`npm install` command](https://docs.npmjs.com/getting-started/installing-npm-packages-locally):

```console
$ npm install http-errors
```

(That installs upstream's package. This fork isn't on npm; see "This fork".)

## Example

```js
const createError = require('http-errors')
const express = require('express')
const app = express()

app.use(function (req, res, next) {
  if (!req.user) return next(createError(401, 'Please login to view this page.'))
  next()
})
```

## API

This is the current API, currently extracted from Koa and subject to change.

### Error Properties

- `expose` - can be used to signal if `message` should be sent to the client,
  defaulting to `false` when `status` >= 500
- `headers` - can be an object of header names to values to be sent to the
  client, defaulting to `undefined`. When defined, the key names should all
  be lower-cased
- `message` - the traditional error message, which should be kept short and all
  single line
- `status` - the status code of the error, mirroring `statusCode` for general
  compatibility
- `statusCode` - the status code of the error, defaulting to `500`

### createError([status], [message], [properties])

Create a new error object with the given message `msg`.
The error object inherits from `createError.HttpError`.

```js
const err = createError(404, 'This video does not exist!')
```

- `status: 500` - the status code as a number
- `message` - the message of the error, defaulting to node's text for that status code.
- `properties` - custom properties to attach to the object

### createError([status], [error], [properties])

Extend the given `error` object with `createError.HttpError`
properties. This will not alter the inheritance of the given
`error` object, and the modified `error` object is the
return value.

```js
fs.readFile('foo.txt', function (err, buf) {
  if (err) {
    let httpError
    if (err.code === 'ENOENT') {
      httpError = createError(404, err, { expose: false })
    } else {
      httpError = createError(500, err)
    }
  }
})
```

- `status` - the status code as a number
- `error` - the error object to extend
- `properties` - custom properties to attach to the object

### createError.isHttpError(val)

Determine if the provided `val` is an `HttpError`. This will return `true`
if the error inherits from the `HttpError` constructor of this module or
matches the "duck type" for an error this module creates. All outputs from
the `createError` factory will return `true` for this function, including
if an non-`HttpError` was passed into the factory.

### new createError\[code || name\](\[msg]\))

Create a new error object with the given message `msg`.
The error object inherits from `createError.HttpError`.

```js
const err = new createError.NotFound()
```

- `code` - the status code as a number
- `name` - the name of the error as a "bumpy case", i.e. `NotFound` or `InternalServerError`.

#### List of all constructors

|Status Code|Constructor Name             |
|-----------|-----------------------------|
|400        |BadRequest                   |
|401        |Unauthorized                 |
|402        |PaymentRequired              |
|403        |Forbidden                    |
|404        |NotFound                     |
|405        |MethodNotAllowed             |
|406        |NotAcceptable                |
|407        |ProxyAuthenticationRequired  |
|408        |RequestTimeout               |
|409        |Conflict                     |
|410        |Gone                         |
|411        |LengthRequired               |
|412        |PreconditionFailed           |
|413        |PayloadTooLarge              |
|414        |URITooLong                   |
|415        |UnsupportedMediaType         |
|416        |RangeNotSatisfiable          |
|417        |ExpectationFailed            |
|418        |ImATeapot                    |
|421        |MisdirectedRequest           |
|422        |UnprocessableEntity          |
|423        |Locked                       |
|424        |FailedDependency             |
|425        |TooEarly                     |
|426        |UpgradeRequired              |
|428        |PreconditionRequired         |
|429        |TooManyRequests              |
|431        |RequestHeaderFieldsTooLarge  |
|451        |UnavailableForLegalReasons   |
|500        |InternalServerError          |
|501        |NotImplemented               |
|502        |BadGateway                   |
|503        |ServiceUnavailable           |
|504        |GatewayTimeout               |
|505        |HTTPVersionNotSupported      |
|506        |VariantAlsoNegotiates        |
|507        |InsufficientStorage          |
|508        |LoopDetected                 |
|509        |BandwidthLimitExceeded       |
|510        |NotExtended                  |
|511        |NetworkAuthenticationRequired|

## Benchmark

`npm run bench` compares this fork with http-errors 2.0.1 on the same calls
(tinybench). CI runs it on every pull request and writes the table to the
job summary.

## License

[MIT](LICENSE)

[ci-image]: https://github.com/abedmurrar/http-errors/actions/workflows/ci.yml/badge.svg?branch=2.x
[ci-url]: https://github.com/abedmurrar/http-errors/actions/workflows/ci.yml
