import { expect, it } from 'vitest'

const sources = import.meta.glob('/src/**/*.{js,jsx}', { eager: true, query: '?raw', import: 'default' })

it('holds nothing that the published site needs', () => {
  const users = Object.entries(sources)
    .filter(([file, text]) => !file.startsWith('/src/dev/') && !file.includes('.test.') && /['"][./]*\/dev\//.test(text))
    .map(([file]) => file)
  // The app opens these pages only while developing.
  expect(users).toEqual(['/src/App.jsx'])
  for (const line of sources['/src/App.jsx'].split('\n').filter(text => text.includes("'./dev/"))) expect(line).toMatch(/lazy(Page)?\(/)
  expect(sources['/src/App.jsx'].match(/'\.\/dev\//g)).toHaveLength(3)
})
