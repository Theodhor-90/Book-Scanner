## Phase 3: Navigation Shell

### Goal

Install React Navigation with a bottom-tabs navigator and create the three-screen app structure (Scanner, History, Settings), wiring the camera viewfinder from Phase 2 into the Scanner tab and placing placeholder content on History and Settings tabs, so the app has its complete navigation skeleton.

### Deliverables

- React Navigation installed with the bottom-tabs navigator package and required dependencies
- Three screens created:
  - **Scanner** — renders the full-screen camera viewfinder component built in Phase 2
  - **History** — placeholder content (to be replaced in Milestone 3)
  - **Settings** — placeholder content (to be replaced in Milestone 4)
- Bottom tab navigator wired up so tapping each tab switches between the three screens
- Tab navigation works correctly alongside the camera viewfinder (no conflicts or unmounting issues)

### Technical Decisions & Constraints

- **Navigation library:** React Navigation with bottom tabs (specified in master plan)
- **Screen structure:** Exactly three screens — Scanner, History, Settings (matching the master plan's app structure)
- **Camera lifecycle:** The camera viewfinder should handle being on an inactive tab gracefully (e.g., not consuming resources when the user is on History or Settings)
- **Placeholder screens:** History and Settings only need minimal placeholder content — they will be implemented in later milestones

### Dependencies

- **Phase 2 (Camera Integration):** Requires the working camera viewfinder component to embed in the Scanner tab