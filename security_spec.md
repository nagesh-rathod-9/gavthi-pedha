# Security Specification — Gavthi Pedha Public Reviews

## 1. Data Invariants
- Every document in `/reviews/{reviewId}` must have `reviewId` matching `^[a-zA-Z0-9_\-]+$` and length `<= 128`.
- Every review contains strictly the allowed schema keys (`name`, `city`, `product`, `rating`, `comment`, `photoData`, `isPublic`, `createdAt`) — no shadow/admin fields allowed.
- No PII (`email`, `phone`, `address`) is stored in `/reviews`.
- `isPublic` must be `true` on creation; `createdAt` must equal `request.time`.
- `rating` must be an integer between `1` and `5`.
- `photoData` must be a string `<= 120000` bytes (either empty string or `data:image/jpeg;base64,...`) to protect Firestore document size and quota.
- Updates and deletes from anonymous storefront clients are denied to prevent tampering or vandalism of other customers' reviews.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Shadow field injection: `{ ..., isAdmin: true }` -> Rejected by `keys().hasOnly(...)`.
2. Forged timestamp: `{ ..., createdAt: "2020-01-01T00:00:00Z" }` -> Rejected by `createdAt == request.time`.
3. Rating out of range (`rating: 6` or `rating: 0` or `rating: "5"`) -> Rejected by `rating is int && rating >= 1 && rating <= 5`.
4. Resource poisoning (`comment` > 500 chars) -> Rejected by `comment.size() <= 500`.
5. Oversized photo payload (`photoData` > 120,000 chars) -> Rejected by `photoData.size() <= 120000`.
6. Malicious non-image photoData (`photoData: "<script>alert(1)</script>"`) -> Rejected by regex `photoData == "" || photoData.matches('^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$')`.
7. ID poisoning (`/reviews/invalid$id` or 200-char ID) -> Rejected by `isValidId(reviewId)`.
8. Hidden review creation (`isPublic: false`) -> Rejected by `isPublic == true`.
9. Client-side update of an existing review -> Rejected (`allow update: if false;`).
10. Client-side deletion of another user's review -> Rejected (`allow delete: if false;`).
11. Unbounded/unfiltered list scraping of non-public docs -> Rejected by `allow list: if resource.data.isPublic == true;`.
12. Access to any undefined collection (`/users/1`, `/admin/1`) -> Rejected by catch-all deny rule.
