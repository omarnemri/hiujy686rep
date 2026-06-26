---
name: React 19 useRef typing
description: React 19 changed useRef signatures — calling useRef<T>() without an initial value is now a type error.
---

In React 19, `useRef<T>()` (no argument) is no longer valid when T doesn't include undefined.

**Rule:** Always pass an explicit initial value:
- `useRef<T | undefined>(undefined)` for mutable timer/handle refs
- `useRef<T | null>(null)` for DOM element refs

**Why:** React 19 tightened the overloads so each form (mutable vs. read-only) is unambiguous. The old `useRef<T>()` pattern (which produced `MutableRefObject<T | undefined>`) was removed.

**How to apply:** Any time you see `useRef<SomeType>()` without an argument in a React 19 codebase, add `| undefined` to the type param and pass `undefined` as the initial value.
