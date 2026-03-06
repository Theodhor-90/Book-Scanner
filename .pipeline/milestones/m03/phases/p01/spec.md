## Phase: Storage Layer

### Goal

Build a storage layer using AsyncStorage that persists scan records with a clean repository pattern. This phase establishes the data foundation that the History screen and scanner integration will consume in subsequent phases.

### Deliverables

- **Scan record data shape** — Define a TypeScript type/interface for scan records containing: ISBN (string), timestamp (ISO string or epoch), and a unique id (UUID or similar).
- **Repository module** — Implement AsyncStorage-backed read/write/delete operations using a simple repository pattern:
  - `getAllScans()` — Read all scan records from storage
  - `addScan(record)` — Write a new scan record
  - `deleteScan(id)` — Delete a single scan record by id
  - `clearAllScans()` — Delete all scan records
- **Graceful error handling** — Storage failures (e.g., AsyncStorage read/write errors) are surfaced without crashing the app (e.g., try/catch with meaningful error returns or logging).

### Technical Decisions & Constraints

- Use `@react-native-async-storage/async-storage` (included in Expo's default packages).
- Store records as a JSON-serialized array under a single AsyncStorage key (simple approach appropriate for v1 volume).
- Repository functions should be async and return meaningful results or errors — no silent swallowing of exceptions.
- The data shape must include all fields needed by the History screen (ISBN, formatted timestamp) and the scanner integration (id for deduplication checks).

### Dependencies

- **Milestone 1 (Foundation)** — Expo project with dev client builds and AsyncStorage available.
- **Milestone 2 (Scanning & Feedback)** — Defines the scan data that this layer will persist (ISBN values from barcode detection).
- No dependency on other M03 phases — this is the first phase.