/* Practice file. Run "node book.cjs". The initial failure is intentional. */
const assert = require('node:assert/strict');
const books = [{id:12, title:'The Path'}, {id:37, title:'The Path'}];

function starred(items, chosen) {
  return items.filter(book => book.title === chosen.title).map(book => book.id);
}

const selected = books[1];
assert.deepEqual(starred(books, selected), [37]);
assert.deepEqual(starred([...books].reverse(), selected), [37]);
console.log('PASS');
