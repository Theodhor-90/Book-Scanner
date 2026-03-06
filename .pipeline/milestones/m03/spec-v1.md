# Milestone 3: Persistence & History

## Goal

Persist every scanned ISBN to AsyncStorage and display a browsable history. After this milestone, scanned books survive app restarts and can be reviewed or removed.

## Scope

- A storage layer using AsyncStorage that saves, reads, and deletes scan records (each record containing an ISBN, timestamp, and unique id) via a repository pattern with graceful error handling
- A fully functional History screen (replacing the Milestone 1 placeholder) showing a FlatList of scan records sorted most-recent-first, with ISBN and formatted timestamp per entry, swipe-to-delete for individual records, a "Clear All" action with confirmation dialog, and an empty-state message
- Integration between the scanner and the storage layer: the scanner's onScan callback persists each new scan record, duplicate checking expands from in-session-only to full persisted history when the duplicate warning setting is enabled, and duplicate scans show a visual indicator

## Phases

1. **Storage Layer** — Define the scan record data shape (ISBN, timestamp, id). Implement AsyncStorage read/write/delete operations using a simple repository pattern. Handle storage errors gracefully (e.g., surface failures without crashing the app).

2. **History Screen** — Replace the History placeholder with a FlatList of scan records sorted by most recent first. Display ISBN and formatted timestamp for each entry. Implement swipe-to-delete for individual records. Add a "Clear All" action with a confirmation dialog. Show an appropriate message when history is empty.

3. **Scanner-Storage Integration** — Wire the scanner's onScan callback to persist each new scan record to AsyncStorage. Update the duplicate warning to check against full persisted history (not just the current session) when the duplicate warning setting is enabled. Show a visual indicator on duplicate scans.

## Exit Criteria

1. Scanned ISBNs persist across app restarts
2. History screen displays all scans in reverse chronological order
3. Swiping a history entry deletes it from storage and the list
4. "Clear All" prompts for confirmation before deleting all records
5. Duplicate ISBN warning (when enabled in settings) checks against full scan history
6. Empty history state shows an appropriate message

## Dependencies

- **Milestone 1 (Foundation)** — Navigation shell with the History placeholder screen, Expo project with dev client builds
- **Milestone 2 (Scanning & Feedback)** — Working barcode scanner with onScan callback, in-session deduplication logic, duplicate warning setting support, toast/haptic/sound feedback pipeline
- **AsyncStorage** — Must be installed and configured in the Expo project (part of Expo's default packages)