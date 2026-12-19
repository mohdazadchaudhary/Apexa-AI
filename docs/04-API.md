# 04 API

All endpoints require a signed-in user (Supabase JWT) except health. JSON responses. Errors:

```json
{ "error": { "code": "FILE_TOO_LARGE", "message": "Max file size is 5 MB." } }
```

| Method + path                  | Purpose                                                                                            |
| ------------------------------ | -------------------------------------------------------------------------------------------------- |
| POST /api/analyses             | Create analysis and start pipeline                                                                 |
| POST /api/analyses/:id/step    | Run the next pipeline step (the client calls it until completed)                                   |
| GET /api/analyses/:id          | Status and, when complete, the report                                                              |
| GET /api/analyses              | History (summaries)                                                                                |
| DELETE /api/analyses/:id       | Delete analysis and its file                                                                       |
| GET /api/roles                 | Role list for the dropdown                                                                         |
| POST /api/resume/refine-bullet | Suggest a grounded rewrite for one experience bullet using the configured resume-improver provider |

## POST /api/analyses

`multipart/form-data`

| Field        | Type                            | Required |
| ------------ | ------------------------------- | -------- |
| resume       | file (pdf, docx, max 5 MB)      | yes      |
| roleId       | string                          | yes      |
| github       | string                          | no       |
| linkedinText | string                          | no       |
| links        | JSON string `{figma?, other?}`  | no       |
| preferences  | JSON string (see 03-DATA-MODEL) | no       |

Response `202`:

```json
{ "id": "uuid", "status": "queued" }
```

## GET /api/analyses/:id

```json
{
  "id": "uuid",
  "status": "scoring",
  "progress": { "step": 4, "total": 8, "label": "Scoring your profile" },
  "report": null
}
```

When `status = completed`, `report` is:

```json
{
  "roleTitle": "Backend Developer",
  "profileFit": 72,
  "components": {
    "skills": 80,
    "projects": 65,
    "experience": 40,
    "platform": 70,
    "keywords": 55,
    "college": 60
  },
  "weightsUsed": {
    "skills": 0.35,
    "projects": 0.2,
    "experience": 0.15,
    "platform": 0.15,
    "keywords": 0.1,
    "college": 0.05
  },
  "skillCategories": [{ "category": "backend", "score": 80 }],
  "matchedSkills": [],
  "missingMustSkills": [],
  "missingGoodSkills": [],
  "matchedKeywords": [],
  "missingKeywords": [],
  "topRoles": [],
  "suggestions": {},
  "platform": {}
}
```

## Error codes

| Code             | HTTP | When                                              |
| ---------------- | ---- | ------------------------------------------------- |
| UNAUTHENTICATED  | 401  | No session                                        |
| FORBIDDEN        | 403  | Signed in but not allowed (e.g. admin-only route) |
| NOT_FOUND        | 404  | Analysis not yours or missing                     |
| FILE_TOO_LARGE   | 413  | Over 5 MB                                         |
| UNSUPPORTED_FILE | 415  | Not pdf/docx                                      |
| INVALID_INPUT    | 422  | Bad role, malformed JSON                          |
| SCANNED_FILE     | 422  | Too little extractable text                       |
| RATE_LIMITED     | 429  | Too many analyses                                 |
| LLM_UNAVAILABLE  | 503  | Provider down and no cache                        |
| INTERNAL         | 500  | Unexpected                                        |

## Rate limit

Max 5 analyses per user per hour (configurable).

## POST /api/resume/refine-bullet

Requires a signed-in user. JSON body: `{ resume, experienceIndex, bulletIndex, jobDescription? }`. The structured resume is validated with Zod; personal contact fields are omitted and remaining resume text is redacted before the model call. Invalid model JSON is retried once. Unsupported numbers or skills are rejected, and the API returns the original bullet with `fallbackUsed: true` if no safe rewrite is available. This endpoint does not persist resume content.
