/*
// [Medium] - Tiktok.
Implement squashObject(obj) to flatten a nested object into a single-level object.
Use dot notation to represent nested keys and array indices.
Preserve primitive values in the resulting object.
*/

// My solution
function isPlainObject(obj) {
  return (
    typeof obj === "object" &&
    obj !== null &&
    Object.getPrototypeOf(obj) === Object.prototype
  );
}

export default function squashObject(obj) {
  const result = {};

  const solve = (keyPrefix, obj) => {
    Object.entries(obj).forEach(([key, value]) => {
      if (isPlainObject(value) || Array.isArray(value)) {
        solve([...keyPrefix, key], value);
      } else {
        const delimitedKey = [...keyPrefix, key].filter(Boolean).join(".");
        result[delimitedKey] = value;
      }
    });
  };

  solve([], obj);
  return result;
}


// ----------------------------- TEST ---------------------------------------
console.log(squashObject({ a: 1, b: { c: 2, d: 3 } }));
// { a: 1, 'b.c': 2, 'b.d': 3 }

console.log(squashObject({ a: { b: { c: 1 } } }));
// { 'a.b.c': 1 }

console.log(squashObject({ users: [{ name: 'John' }, { name: 'Jane' }] }));
// { 'users.0.name': 'John', 'users.1.name': 'Jane' }

console.log(squashObject({ a: [1, 2, 3] }));
// { 'a.0': 1, 'a.1': 2, 'a.2': 3 }

console.log(squashObject({ a: 1, b: null, c: true }));
// { a: 1, b: null, c: true }

console.log(squashObject({ a: { b: [1, { c: 2 }] } }));
// { 'a.b.0': 1, 'a.b.1.c': 2 }