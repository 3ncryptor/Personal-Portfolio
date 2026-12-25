// Types for static image imports (`import x from './a.webp'`). Next writes the same reference into
// next-env.d.ts, but that file is generated and gitignored, so a fresh checkout (CI) needs this one.
/// <reference types="next/image-types/global" />
