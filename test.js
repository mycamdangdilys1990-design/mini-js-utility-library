// ─── Test Suite ───────────────────────────────────────
// Importing from index.js exactly like an external consumer would

import {
  customMap,
  customFilter,
  customReduce,
  groupBy,
  flattenArray,
  once,
  memoize,
  createCounter,
  createSecretHolder,
  compose,
  deepClone,
  pipeAsync,
  createEventEmitter,
} from "./index.js";

// ─── Arrays ───────────────────────────────────────────
console.log("=== Arrays ===");

console.log(customMap([1, 2, 3], (x) => x * 2));
// ✅ [2, 4, 6]

console.log(customFilter([1, 2, 3, 4], (x) => x % 2 === 0));
// ✅ [2, 4]

console.log(customReduce([1, 2, 3], (acc, cur) => acc + cur, 0));
// ✅ 6

console.log(
  groupBy(
    [
      { name: "Omar", role: "admin" },
      { name: "Sara", role: "user" },
      { name: "Ali", role: "admin" },
    ],
    "role",
  ),
);
// ✅ { admin: [{Omar}, {Ali}], user: [{Sara}] }

console.log(flattenArray([1, [2, [3, [4]]]]));
// ✅ [1, 2, 3, 4]

// ─── Closures ─────────────────────────────────────────
console.log("\n=== Closures ===");

const initOnce = once(() => "initialized");
console.log(initOnce()); // ✅ "initialized"
console.log(initOnce()); // ✅ "initialized" — not called again

const double = memoize((n) => n * 2);
console.log(double(5)); // ✅ 10
console.log(double(5)); // ✅ 10 — from cache

const counter = createCounter(10);
counter.increment();
counter.increment();
console.log(counter.getCount()); // ✅ 12
counter.reset();
console.log(counter.getCount()); // ✅ 10

const secret = createSecretHolder("my-password");
console.log(secret.getSecret()); // ✅ "my-password"
secret.setSecret("new-password");
console.log(secret.getSecret()); // ✅ "new-password"
console.log(secret.secret); // ✅ undefined — truly private

// ─── Functions ────────────────────────────────────────
console.log("\n=== Functions ===");

const add1 = (x) => x + 1;
const times2 = (x) => x * 2;
const square = (x) => x * x;

console.log(compose(square, times2, add1)(3));
// add1(3)=4 → times2(4)=8 → square(8)=64
// ✅ 64

const original = { name: "Omar", address: { city: "Alexandria" } };
const copy = deepClone(original);
copy.address.city = "Cairo";
console.log(original.address.city); // ✅ "Alexandria" — untouched
console.log(copy.address.city); // ✅ "Cairo"

// ─── Async ────────────────────────────────────────────
console.log("\n=== Async ===");

const getUser = async (id) => ({ id, name: "Omar" });
const getProfile = async (user) => ({ ...user, role: "admin" });
const format = async (user) => `${user.name} — ${user.role}`;

pipeAsync(getUser, getProfile, format)(1).then((result) => console.log(result));
// ✅ "Omar — admin"

pipeAsync(
  getUser,
  async () => {
    throw new Error("pipeline broke");
  },
  format,
)(1).catch((err) => console.log(err.message));
// ✅ "pipeline broke"

// ─── EventEmitter ─────────────────────────────────────
console.log("\n=== EventEmitter ===");

const emitter = createEventEmitter();

// basic on + emit
emitter.on("login", (user) => console.log(`Welcome ${user.name}`));
emitter.emit("login", { name: "Omar" });
// ✅ "Welcome Omar"

// off
const handler = (user) => console.log(`Handler: ${user.name}`);
emitter.on("login", handler);
emitter.off("login", handler);
emitter.emit("login", { name: "Ali" });
// ✅ handler does NOT fire — only "Welcome Ali" prints

// once
emitter.once("login", (user) => console.log(`Once: ${user.name}`));
emitter.emit("login", { name: "Sara" }); // ✅ "Once: Sara" fires
emitter.emit("login", { name: "Sara" }); // ✅ nothing — removed

// unsubscribe from .on() return value
const unsub = emitter.on("logout", () => console.log("logged out"));
emitter.emit("logout"); // ✅ "logged out"
unsub();
emitter.emit("logout"); // ✅ nothing

// edge case
emitter.emit("nonexistent"); // ✅ no crash
