import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { describe, it } from 'node:test'

const require = createRequire(import.meta.url)

describe('package entry', () => {
  it('import() default-exports the Notes class', async () => {
    const { default: Notes } = await import('@haraka/notes')
    const notes = new Notes()
    notes.set('a.b', 1)
    assert.equal(notes.get('a.b'), 1)
  })

  it('require() returns the same class as import()', async () => {
    const Notes = require('@haraka/notes')
    assert.equal(typeof Notes, 'function')
    assert.equal(Notes, (await import('@haraka/notes')).default)
  })

  it('rejects deep imports', async () => {
    await assert.rejects(import('@haraka/notes/index.js'), {
      code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
    })
    assert.throws(() => require('@haraka/notes/index.js'), {
      code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
    })
  })
})
