// Path segments that would let a caller walk into a prototype and pollute
// it process-wide. Rejected in both get() and set().
const FORBIDDEN_SEGMENTS = new Set(['__proto__', 'constructor', 'prototype'])

/**
 * Set the value at a path, creating objects along it as needed. An undefined
 * path or value is ignored.
 *
 * @callback SetFn
 * @param {string | string[]} path `'a.b.c'` or `['a', 'b', 'c']`.
 * @param {unknown} value
 * @param {boolean} [onlyWhenUndefined] Leave an existing value in place.
 * @returns {void}
 * @throws {TypeError} When a path segment is `__proto__`, `constructor` or `prototype`.
 */

/**
 * Get the value at a path.
 *
 * @callback GetFn
 * @param {string | string[]} path `'a.b.c'` or `['a', 'b', 'c']`.
 * @returns {any} Undefined when any segment is missing.
 * @throws {TypeError} When a path segment is `__proto__`, `constructor` or `prototype`.
 */

// typed as a record so any note can be read or written: notes.anything
/** @type {new () => Record<string, any>} */
const NoteBag = Object

/** Notes on a connection, transaction or plugin, with path-based get and set. */
class Notes extends NoteBag {
  /** @param {Record<string, any>} [notes] Initial notes. */
  constructor(notes) {
    super()
    if (notes && typeof notes === 'object') {
      Object.assign(this, notes)
    }

    // assigned for the declaration tsc emits, then locked: a note can't replace them
    /** @type {SetFn} */
    this.set = assignPathValue.bind(this)
    /** @type {GetFn} */
    this.get = getPathValue.bind(this)
    for (const name of ['set', 'get']) {
      Object.defineProperty(this, name, {
        configurable: false,
        enumerable: false,
        writable: false,
      })
    }
  }
}

export default Notes
export { Notes as 'module.exports' }

function getSegments(path) {
  let segments

  // a dot.delimited.path
  if (typeof path === 'string') {
    segments = path.split('.')
  } else if (Array.isArray(path)) {
    // ['one', 'two', 'thr.ee'] — copy so we never mutate the caller's array
    segments = path.slice()
  } else {
    throw new TypeError(
      `notes path must be a string or array, got ${path === null ? 'null' : typeof path}`,
    )
  }

  for (const segment of segments) {
    if (FORBIDDEN_SEGMENTS.has(segment)) {
      throw new TypeError(`notes path segment "${segment}" is not allowed`)
    }
  }
  return segments
}

function assignPathValue(path, value, onlyWhenUndefined) {
  if (path === undefined || value === undefined) return

  const segments = getSegments(path)
  const label = Array.isArray(path) ? path.join('.') : path
  let dest = this

  while (segments.length > 1) {
    const seg = segments[0]
    const cur = dest[seg]
    if (cur === undefined || cur === null) {
      // autovivify any missing path
      dest[seg] = {}
    } else if (typeof cur !== 'object' && typeof cur !== 'function') {
      // an existing scalar (e.g. false/0/'') is in the way; the author
      // asked to write here, so overwrite it but warn about the loss
      console.warn(
        `[WARN] [notes] set("${label}"): overwriting ${typeof cur} at "${seg}"`,
      )
      dest[seg] = {}
    }
    // set dest one path segment deeper
    dest = dest[segments.shift()]
  }
  if (onlyWhenUndefined) {
    if (dest[segments[0]] === undefined) dest[segments[0]] = value
  } else {
    dest[segments[0]] = value
  }
}

function getPathValue(path) {
  if (!path) return
  const segments = getSegments(path)
  return segments.reduce((prev, curr) => {
    return prev ? prev[curr] : undefined
  }, this)
}
