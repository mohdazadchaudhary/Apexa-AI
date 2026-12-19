# 08 Security and Privacy

## Security checklist
- [x] HTTPS only (Vercel default)
- [x] Row level security on `analyses`; storage bucket private with owner policy (tested with IT-08/AC-09)
- [x] API keys only in server env; never `NEXT_PUBLIC_` for secrets
- [x] File type check by extension and magic bytes; max 5 MB
- [x] Per-user rate limit (5 analyses/hour)
- [x] LLM input delimited; output schema-validated; injection tests pass
- [x] No `dangerouslySetInnerHTML` with resume or LLM text
- [ ] Signed URLs for any file download, short expiry (post-MVP)
- [ ] Dependencies audited (`pnpm audit`) (post-MVP)

## Privacy rules
1. Redact name, email, phone before any external LLM call.
2. Show a notice before upload explaining how data is used.
3. If the LLM provider's free tier may use content to improve its products, do not send unredacted personal data to it.
4. Provide "Delete analysis" and "Delete account"; deletion removes the stored file.
5. Store only what the report needs. Do not log resume text.
6. Retention: until deleted by the user, or a period set by the product owner.

## Data classification
| Data | Sensitivity | Handling |
|---|---|---|
| Resume file | High | Private bucket, owner-only |
| Parsed resume JSON | High | RLS, no logging |
| Scores and suggestions | Medium | RLS |
| Role KB | Low | Repo config |

## Incident basics
Rotate keys if leaked, revoke GitHub token, delete affected rows, note the incident in PROGRESS.md.
