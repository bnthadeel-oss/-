# Security Specification — جدار العز - ابتدائية العش

## 1. Data Invariants
1. Every document in `/greetings/{cardId}` MUST contain strictly the six allowed fields: `senderName`, `senderRole`, `message`, `cardStyle`, `isPublished`, and `createdAt`. No shadow fields or PII (emails, phone numbers) are permitted.
2. `senderName` MUST be a non-empty string between 2 and 80 characters; `message` MUST be a string between 4 and 450 characters.
3. `senderRole` MUST match the strict enum `['طالبة', 'طالب', 'معلمة', 'ولي أمر', 'إدارية', 'ضيف']` and `cardStyle` MUST match `['emerald', 'gold', 'ivory']`.
4. `isPublished` MUST be boolean `true` upon creation; `createdAt` MUST strictly equal `request.time`.
5. Document IDs (`cardId`, `uid`) MUST pass `isValidId()` (`^[a-zA-Z0-9_\\-]+$`, length `<= 128`).
6. Public list queries MUST filter on `resource.data.isPublished == true` to prevent scraping unpublished/moderated records.
7. Only verified school administrators (`isAdmin()`) may update, delete, or read `/admins/{uid}` documents; self-promotion to admin is completely blocked.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection**: `{ senderName: "سارة", senderRole: "طالبة", message: "كل عام والوطن بخير", cardStyle: "emerald", isPublished: true, createdAt: SERVER_TIME, isAdmin: true }`
2. **Client-Spoofed Timestamp**: `{ senderName: "سارة", senderRole: "طالبة", message: "تهنئة", cardStyle: "emerald", isPublished: true, createdAt: "2020-01-01T00:00:00Z" }`
3. **Oversized Message (Denial of Wallet)**: `message` of 10,000 characters (> 450).
4. **Empty / 1-Char Sender Name**: `senderName: "أ"` (< 2 chars).
5. **Invalid Role Enum**: `senderRole: "مدير النظام"` (not in allowlist).
6. **Invalid Style Enum**: `cardStyle: "neon-purple"` (not in allowlist).
7. **Unpublished Card Creation**: `isPublished: false` on create.
8. **ID Poisoning**: Document ID of 200 characters or containing special characters (`card$123`).
9. **Unauthenticated Delete**: Visitor attempting `deleteDoc` on `/greetings/card1`.
10. **Non-Admin Update**: Regular signed-in user attempting `updateDoc` on `/greetings/card1`.
11. **Admin Self-Escalation**: Non-admin user attempting `setDoc` on `/admins/<their_uid>`.
12. **Unfiltered / Unscoped Read on Admins**: Non-admin user attempting `getDoc` or `getDocs` on `/admins`.
