'use strict'

// The constructor lists in README.md and index.d.ts must name exactly the
// constructors the module exports, with their status codes. The README check
// is 2.0.1's scripts/lint-readme-list.js (run by its `npm run lint`), here
// both ways.

const { describe, it } = require('node:test')
const assert = require('node:assert')
const fs = require('node:fs')
const path = require('node:path')
const createError = require('..')

// [code, name] for every named constructor, as the module exports them
const exported = Object.keys(createError)
  .filter((key) => Number.isNaN(Number(key)) && key !== 'HttpError' && key !== 'isHttpError')
  .map((key) => {
    const statusCode = createError[key].prototype.statusCode
    assert.strictEqual(createError[statusCode], createError[key], key + ' is also exported as ' + statusCode)
    return statusCode + ' ' + key
  })

function read(file) {
  return fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
}

describe('constructor lists', function () {
  it('every constructor is exported by name and by code', function () {
    const codes = Object.keys(createError).filter((key) => !Number.isNaN(Number(key)))
    assert.strictEqual(codes.length, exported.length)
    assert.strictEqual(exported.length, 41)
  })

  it('README.md lists every constructor, and no others', function () {
    const listed = Array.from(read('README.md').matchAll(/^\|(\d{3})\s*\|(\w+)\s*\|$/gm), (m) => m[1] + ' ' + m[2])
    assert.deepStrictEqual(listed, exported)
  })

  it('index.d.ts declares every constructor, and no others', function () {
    const declared = Array.from(
      read('index.d.ts').matchAll(/Record<'(\w+)' \| '(\d{3})', HttpErrorConstructor<(\d{3})>>/g),
      (m) => {
        assert.strictEqual(m[2], m[3], m[1] + ' has one status code')
        return m[2] + ' ' + m[1]
      }
    )
    assert.deepStrictEqual(declared, exported)
  })
})
