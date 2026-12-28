// The JS APIs pdf.js (vendor/, the modern build) calls without a fallback, for browsers older than it expects:
// Chrome 114, the first with the side panel, lacks every one below. Each is added only when missing. Imported before
// pdf.js on the page and in its worker (pdf-worker.js). pdf.js's legacy build carries core-js for this instead, which
// the Chrome Web Store rejected as obfuscated code. Not needed: structuredClone (Chrome 98) and Float16Array (pdf.js
// checks for it).

function fill(target, name, value) {
  if (!(name in target)) Object.defineProperty(target, name, { value, writable: true, configurable: true });
}

// Iterator and the helpers pdf.js calls on Map, Set and array iterators (Chrome 122).
if (typeof Iterator === 'undefined') {
  globalThis.Iterator = function Iterator() {};
  Iterator.prototype = Object.getPrototypeOf(Object.getPrototypeOf([].values()));
}
fill(Iterator.prototype, 'toArray', function () {
  return [...this];
});
fill(Iterator.prototype, 'filter', function* (keep) {
  let i = 0;
  for (const value of this) if (keep(value, i++)) yield value;
});
fill(Iterator.prototype, 'find', function (match) {
  let i = 0;
  for (const value of this) if (match(value, i++)) return value;
  return undefined;
});
fill(Iterator.prototype, 'some', function (match) {
  let i = 0;
  for (const value of this) if (match(value, i++)) return true;
  return false;
});

fill(Set.prototype, 'intersection', function (other) { // Chrome 122
  return new Set([...this].filter((value) => other.has(value)));
});

fill(URL, 'parse', (url, base) => { // Chrome 126
  try {
    return new URL(url, base);
  } catch {
    return null;
  }
});

fill(Promise, 'withResolvers', () => { // Chrome 119
  let resolve, reject;
  const promise = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
});

fill(Promise, 'try', (fn, ...args) => new Promise((resolve) => resolve(fn(...args)))); // Chrome 128

for (const Store of [Map, WeakMap]) {
  fill(Store.prototype, 'getOrInsert', function (key, value) {
    if (!this.has(key)) this.set(key, value);
    return this.get(key);
  });
  fill(Store.prototype, 'getOrInsertComputed', function (key, compute) {
    if (!this.has(key)) this.set(key, compute(key));
    return this.get(key);
  });
}

// ponytail: a plain running sum, not sumPrecise's exact one; pdf.js sums byte counts and glyph widths, where
// float rounding is far below anything shown. Use a compensated (Neumaier) sum if it ever adds money.
fill(Math, 'sumPrecise', (values) => {
  let sum = 0;
  for (const value of values) sum += value;
  return sum;
});

// Base64 and hex for bytes; the standard alphabet only, the only one pdf.js asks for.
fill(Uint8Array, 'fromBase64', (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0)));
fill(Uint8Array.prototype, 'toBase64', function () {
  let text = '';
  for (let i = 0; i < this.length; i += 0x8000) text += String.fromCharCode(...this.subarray(i, i + 0x8000));
  return btoa(text);
});
fill(Uint8Array.prototype, 'toHex', function () {
  return Array.from(this, (byte) => byte.toString(16).padStart(2, '0')).join('');
});
