---
'@dhruv-m-patel/react-components': minor
---

Add `ClientOnly`, a wrapper that defers rendering its children until after
hydration. Use it around anything that reads a browser global during render:
hooks touching `window` throw on the server, and hooks reading `navigator`
return a different value there, causing a hydration mismatch. Accepts an
optional `fallback` rendered on the server and during the first client render.
