# Task 3: Spacing and Typography Normalization

## Objective

Audit and correct all spacing and font size values across screens and components to conform to the 8px spacing grid (8, 16, 24, 32) and the fixed type scale (14px, 16px, 20px, 24px).

## Deliverables

- Updated `screens/SettingsScreen.tsx` with corrected spacing and font size values
- Updated `components/ScanCounterBadge.tsx` with corrected font size
- Updated `components/PermissionDeniedFallback.tsx` with corrected spacing
- Updated `screens/HistoryScreen.tsx` with corrected spacing

## Implementation Details

Apply the following specific corrections (all deviations have been pre-audited):

### SettingsScreen.tsx — spacing deviations:
| Style property | Current value | Target value |
|---|---|---|
| `sectionHeader.marginBottom` | 12 | 16 |
| `row.paddingVertical` | 14 | 16 |
| `rowTextContainer.marginRight` | 12 | 16 |
| `rowSubtitle.marginTop` | 2 | 8 |

### SettingsScreen.tsx — font size deviations:
| Style property | Current value | Target value |
|---|---|---|
| `sectionHeader.fontSize` | 13 | 14 |

### ScanCounterBadge.tsx — font size deviations:
| Style property | Current value | Target value |
|---|---|---|
| `text.fontSize` | 18 | 20 |

### PermissionDeniedFallback.tsx — spacing deviations:
| Style property | Current value | Target value |
|---|---|---|
| `button.marginTop` | 20 | 24 |
| `button.paddingVertical` | 12 | 16 |

### HistoryScreen.tsx — spacing deviations:
| Style property | Current value | Target value |
|---|---|---|
| `timestamp.marginTop` | 4 | 8 |

All other spacing and font size values across screens and components already conform (verified: `CameraViewfinder.tsx`, `SwipeableRow.tsx`, `TabNavigator.tsx` have no deviating values).

## Files to Modify

- `screens/SettingsScreen.tsx`
- `components/ScanCounterBadge.tsx`
- `components/PermissionDeniedFallback.tsx`
- `screens/HistoryScreen.tsx`

## Dependencies

- Depends on Task 1 and Task 2 being complete (or at least independent — no code conflicts)
- Requires Phase 1 (Settings Screen) to be complete — settings UI must exist for spacing updates
- Requires Phase 2 (Theming) to be complete — all screens must already use theme tokens

## Verification Criteria

1. `SettingsScreen.tsx`: `sectionHeader.marginBottom` is 16, `row.paddingVertical` is 16, `rowTextContainer.marginRight` is 16, `rowSubtitle.marginTop` is 8, `sectionHeader.fontSize` is 14
2. `ScanCounterBadge.tsx`: `text.fontSize` is 20
3. `PermissionDeniedFallback.tsx`: `button.marginTop` is 24, `button.paddingVertical` is 16
4. `HistoryScreen.tsx`: `timestamp.marginTop` is 8
5. All spacing values across the app conform to the 8px grid (8, 16, 24, 32)
6. All font sizes across the app use the type scale (14, 16, 20, 24)