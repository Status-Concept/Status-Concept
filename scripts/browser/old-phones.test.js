// @vitest-environment node
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { expect, it } from 'vitest'
import { unreadableFiles } from './old-phones.mjs'

it('has no expression in the code that those phones cannot read', () => {
  const files = readdirSync('src', { recursive: true }).filter(file => /\.jsx?$/.test(file) && !/\.test\./.test(file))
  const code = files.map(file => [file, readFileSync(path.join('src', file), 'utf8').replace(/^\s*\/\/.*$/gm, '')])
  expect(code.filter(([, text]) => /\(\?<[=!]/.test(text)).map(([file]) => file)).toEqual([])
})

it('finds what phones on iOS 15 and 16 cannot read in the built files', () => {
  const folder = mkdtempSync(path.join(tmpdir(), 'statvs-old-phones-'))
  try {
    writeFileSync(path.join(folder, 'good.js'), 'const a=/(\\d) x (?=\\d)/g,b=/(?<name>a)/;')
    expect(unreadableFiles(folder)).toEqual([])
    writeFileSync(path.join(folder, 'bad.js'), 'const a=/(?<=\\d) x/g;class B{static{this.c=1}}')
    expect(unreadableFiles(folder)).toHaveLength(2)
  } finally { rmSync(folder, { recursive: true }) }
})
