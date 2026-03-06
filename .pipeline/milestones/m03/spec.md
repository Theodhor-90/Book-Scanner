## Milestone 3: Persistence & History

### Goal

Persist every scanned ISBN to AsyncStorage and display a browsable history. After this milestone, scanned books survive app restarts and can be reviewed or removed.

### Technical Context

- **Storage:** AsyncStorage for scan history persistence
- **Data shape:** Scan record includes ISBN, timestamp, and id
- **History screen:** Replaces the placeholder created in Milestone 1
- **Integration with scanner:** The scanner's onScan callback (from Milestone 2) is wired to persist each new scan record
- **Duplicate warning:** When the duplicate warning setting is enabled, duplicate checking expands from in-session only (Milestone 2) to checking against full persisted history

### Phases

1. **Storage Layer** — Define the scan record data shape (ISBN, timestamp, id), implement AsyncStorage read/write/delete operations with a simple repository pattern, handle storage errors gracefully.
2. **History Screen** — Replace the History placeholder with a FlatList of scan records sorted by most recent first, display ISBN and formatted timestamp for each entry, implement swipe-to-delete for individual records, add a "Clear All" action with confirmation dialog.
3. **Scanner-Storage Integration** — Wire the scanner's onScan callback to persist each new scan record, update the duplicate warning to check against full history (not just the current session) when the duplicate warning setting is enabled, show a visual indicator on duplicate scans.

### Exit Criteria

1. Scanned ISBNs persist across app restarts
2. History screen displays all scans in reverse chronological order
3. Swiping a history entry deletes it from storage and the list
4. "Clear All" prompts for confirmation before deleting all records
5. Duplicate ISBN warning (when enabled in settings) checks against full scan history
6. Empty history state shows an appropriate message