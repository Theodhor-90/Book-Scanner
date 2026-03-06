TypeScript check passed with no errors. Here's the summary:

- **`storage/scanRepository.ts`** — Modified: wrapped all five async functions (`getAllScans`, `addScan`, `deleteScan`, `clearAllScans`, `hasIsbn`) in try/catch blocks with `console.error` logging and sensible default returns (`[]` for `getAllScans`, `false` for the rest)