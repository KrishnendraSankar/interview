# Topic: Closures & Real-World Usage

### Implement a once function.

_once(fn) should return a new function that:Calls fn only the first timeStores and returns the same result on every subsequent callPreserves this context and argumentsExample
const initialize = once(() => {
console.log("Initialized");
return 42;
});initialize(); // "Initialized", returns 42
initialize(); // returns 42 (no log)
initialize(); // returns 42_

✅ Interview-Ready Answer (Code)
function once(fn) {
let called = false;
let result;

return function (...args) {
if (!called) {
called = true;
result = fn.apply(this, args);
}
return result;
};
}
