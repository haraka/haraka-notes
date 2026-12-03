# @haraka/notes

[![Build][ci-img]][ci-url] [![Qlty][qlty-img]][qlty-url] [![Cover][cov-img]][cov-url]

Notes are objects that exist on Haraka connections and transactions. Prior to the release of [haraka-notes](https://github.com/haraka/haraka-notes), notes was just an empty object. Now notes is an empty object with two functions:

## Usage

```js
import Notes from '@haraka/notes'
const myNote = new Notes()

myNote.set('some.path', 'a value') // { some: {path: 'a value'}}
myNote.get('some.path') // 'a value'
```

The package is ESM and requires Node 24+. CommonJS code can still `require('@haraka/notes')`, which returns the class.

### set (path, value, [onlyWhenUndefined])

Sets a note at a dot delimited path to the specified value. The path can be any number of levels deep and any missing objects in the path are [autovivified](https://en.wikipedia.org/wiki/Autovivification). Perl afficianados, contain yourselves.

#### set default

If the third set argument is any truthy value, then the property is only set if the current value is undefined. This is useful for applying default values.

```js
connection.transaction.notes.set('queue.wants', 'smtp_forward')
```

The above command sets `connection.transaction.notes.queue.wants` to the value 'smtp_forward'.

### get (path)

Fetches the value of a note from a given dot delimited path.

```js
connection.transaction.notes.get('queue.wants')
```

## Array Syntax

The get and set functions support passing the path as an array of strings. This might be useful to the type of masochist that has dots in their JS/JSON keys. Example:

```js
connection.transaction.notes.get(['i.do', 'like', 'pa.in'])
```

## [Note Path Registry](https://github.com/haraka/haraka-notes/wiki)

To reduce the likelihood of namespace collisions in Haraka notes, consider registering the note paths your plugins use [in the registry](https://github.com/haraka/haraka-notes/wiki).

<!-- leave these buried at the bottom of the document -->

[ci-img]: https://github.com/haraka/haraka-notes/actions/workflows/ci.yml/badge.svg
[ci-url]: https://github.com/haraka/haraka-notes/actions/workflows/ci.yml
[cov-img]: https://codecov.io/github/haraka/haraka-notes/coverage.svg
[cov-url]: https://codecov.io/github/haraka/haraka-notes
[qlty-img]: https://qlty.sh/gh/haraka/projects/haraka-notes/maintainability.svg
[qlty-url]: https://qlty.sh/gh/haraka/projects/haraka-notes
