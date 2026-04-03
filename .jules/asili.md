## 2024-04-03 - Not Now Links Too Small
**Screen affected:** FocusConfirm.tsx, ReminderCard.tsx, UpgradeCard.tsx
**Learning:** The "Not now" text links looked fine on desktop, but their 4-8px padding made them too small and hard to reach reliably as touch targets on the 393px Redmi Note 12 viewport.
**Action:** Always ensure textual dismiss actions have at least 14px vertical padding and convert them to `<motion.button>` with `whileTap={{ scale: 0.96 }}` so users get positive feedback when dismissing.
