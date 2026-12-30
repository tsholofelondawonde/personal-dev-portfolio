// Vitest stand-in for the `server-only` package. The real package throws when
// imported outside a React Server Components build, which is exactly what a
// unit test is. Next.js still enforces the boundary in the real build.
export {};
