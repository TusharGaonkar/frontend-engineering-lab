/* Medium 
Implement deepOmit(val, keys) to recursively remove specified keys
from an object at every nesting level.

Requirements:
1. Remove all properties whose keys exist in the keys array.
2. Recursively process nested plain objects.
3. Handle arrays containing objects and nested arrays.
4. Preserve primitive values and properties that don't match.
5. Return a new structure without mutating the original input.
6. Support objects and arrays as root-level inputs.
*/

// My solution
function isPlainObject (item) {
   if(typeof item === "object" && item!==null && Object.getPrototypeOf(item) === Object.prototype) return true;
	 return false;
}

export default function deepOmit(obj, keys) {
	  if(isPlainObject(obj)) {
		return Object.entries(obj).reduce((acc , curr) => {
            const [key , value] = curr;
			if(keys.includes(key)) return acc;
            else if(isPlainObject(value)) {
            acc[key] = deepOmit(value , keys)
            }
            else if(Array.isArray(value)) {
              acc[key] = value.map((item) => {
                 return deepOmit(item , keys);
              })
           }
           else acc[key] = value;

          return acc;
        } , {})
   }  

   if(Array.isArray(obj)) {
     return obj.map((item) => deepOmit(item , keys))
   }

   return obj;
}


//----------------------------------- TEST --------------------------------------------
// Test 1: Basic object
console.log(deepOmit({ a: 1, b: 2, c: 3 }, ['b']));
// { a: 1, c: 3 }

// Test 2: Nested object
console.log(deepOmit({ a: 1, b: { c: 2, d: 3 } }, ['c']));
// { a: 1, b: { d: 3 } }

// Test 3: Multiple keys at different levels
console.log(deepOmit(
  { a: 1, b: 2, c: { a: 3, d: 4 } },
  ['a', 'd']
));
// { b: 2, c: {} }

// Test 4: Objects inside arrays
console.log(deepOmit({
  users: [
    { id: 1, password: 'abc' },
    { id: 2, password: 'xyz' }
  ]
}, ['password']));
// { users: [{ id: 1 }, { id: 2 }] }

// Test 5: Nested arrays and objects
console.log(deepOmit({
  data: [
    {
      id: 1,
      details: { secret: 'x', name: 'John' }
    }
  ]
}, ['secret']));
// { data: [{ id: 1, details: { name: 'John' } }] }

// Test 6: Root-level array
console.log(deepOmit([
  { id: 1, password: 'abc' },
  { id: 2, password: 'xyz' }
], ['password']));
// [{ id: 1 }, { id: 2 }]

// Test 7: Primitive values
console.log(deepOmit(42, ['a']));
// 42

console.log(deepOmit('hello', ['a']));
// 'hello'

// Test 8: Empty keys array
console.log(deepOmit({ a: 1, b: { c: 2 } }, []));
// { a: 1, b: { c: 2 } }

// Test 9: Empty objects and arrays
console.log(deepOmit({
  a: {},
  b: [],
  c: { d: [] }
}, ['x']));
// { a: {}, b: [], c: { d: [] } }

// Test 10: Original object should not mutate
const input = {
  a: 1,
  nested: { secret: 123, b: 2 }
};

const result = deepOmit(input, ['secret']);

console.log(result);
// { a: 1, nested: { b: 2 } }

console.log(input);
// { a: 1, nested: { secret: 123, b: 2 } }