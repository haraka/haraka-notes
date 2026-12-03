import Notes from '@haraka/notes'

const notes: Notes = new Notes({ seeded: true })
new Notes()

notes.set('a.b.c', 1)
notes.set(['x', 'y.z'], 'value', true)
const read: unknown = notes.get('a.b.c')
const fromArray: unknown = notes.get(['x', 'y.z'])

// any note can be read or written directly
notes.anything = { nested: 1 }
const direct: unknown = notes.seeded

// @ts-expect-error get and set are read-only
notes.get = () => 1
// @ts-expect-error a path is a string or an array of strings
notes.set(42, 'value')
// @ts-expect-error get takes a path
notes.get()
// @ts-expect-error the initial notes are an object
new Notes('seed')

export type Unused = [typeof read, typeof fromArray, typeof direct]
