---
name: Light Mode FOUC Fix — Next.js App Router
description: How to properly wire a dark/light theme toggle in Next.js App Router without flash or hard-coded class blocking it.
---

## The rule
Never hard-code a theme class (`dark`/`light`) on the `<html>` element in `layout.tsx`. It will permanently override any client-side class manipulation done by a ThemeContext.

## Why
`layout.tsx` renders server-side and its static className becomes the initial HTML. React's `suppressHydrationWarning` does not help — it only suppresses the mismatch warning, it does not remove the hard-coded class. The ThemeContext's `classList.add(resolved)` runs after hydration, but if `dark` is already baked in, `classList.remove("dark")` must be called explicitly — and it never was.

## How to apply
1. Remove any theme class from `<html>` in `layout.tsx` (leave it bare or with font variables only).
2. Add a pre-hydration inline script as the FIRST child of `<body>` (not inside `<head>` — Next.js App Router manages `<head>` itself):
   ```tsx
   <body>
     <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `
       (function(){
         try {
           var t = localStorage.getItem('reps-theme') || 'dark';
           var r = t === 'system'
             ? (window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')
             : t;
           document.documentElement.classList.add(r);
         } catch(e) { document.documentElement.classList.add('dark'); }
       })();
     ` }} />
     <ThemeProvider>...
   ```
3. ThemeContext applies `classList.remove("dark","light"); classList.add(resolved)` on every change — this works because the html element starts with no baked-in class.

## React type import quirk
When removing `import React from 'react'` (not needed in JSX transform), any `React.ChangeEvent`, `React.FormEvent`, `React.ElementType` type annotations break at runtime. Always import types directly: `import type { ChangeEvent, FormEvent, ElementType } from 'react'`.
