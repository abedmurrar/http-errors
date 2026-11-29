'use strict'

// The fork against http-errors 2.0.1 on the same calls: operations per second
// for each, and the ratio. Run with `npm run bench`. CI writes the table to
// the job summary.

const fs = require('node:fs')
const { Bench } = require('tinybench')
const fork = require('..')
const reference = require('http-errors-2.0.1')

// an error each module wraps, made once (createError sets the same
// properties on it each time, so every run takes the same path)
const wrapped = new Map([
  [fork, new Error('boom')],
  [reference, new Error('boom')]
])

const calls = {
  'createError(404)': (createError) => createError(404),
  "createError(500, 'msg')": (createError) => createError(500, 'msg'),
  'new createError.NotFound()': (createError) => new createError.NotFound(),
  'createError(400, err)': (createError) => createError(400, wrapped.get(createError))
}

async function main() {
  const rows = []
  for (const [name, call] of Object.entries(calls)) {
    const ours = call(fork)
    const theirs = call(reference)
    if (ours.name !== theirs.name || ours.status !== theirs.status || ours.message !== theirs.message) {
      throw new Error('different result for ' + name)
    }
    const bench = new Bench({ time: Number(process.env.BENCH_TIME_MS) || 500 })
    bench.add('2.0.1', () => call(reference))
    bench.add('fork', () => call(fork))
    await bench.run()
    const [ref, fk] = bench.tasks.map((t) => t.result.throughput.mean)
    rows.push('| `' + name + '` | ' + fmt(ref) + ' | ' + fmt(fk) + ' | ' + (fk / ref).toFixed(2) + 'x |')
  }
  const table = ['| Call | 2.0.1 (ops/s) | fork (ops/s) | fork / 2.0.1 |', '|---|---:|---:|---:|']
    .concat(rows)
    .join('\n')
  console.log('Node.js ' + process.version + '\n\n' + table)
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      '### Benchmark, Node.js ' + process.version + '\n\n' + table + '\n'
    )
  }
}

function fmt(n) {
  return Math.round(n).toLocaleString('en-US')
}

main()
