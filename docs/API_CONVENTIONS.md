# API Conventions

## Style
- REST, versioned prefix (e.g. `/api/v1`).
- OpenAPI documentation.
- JSON request/response.
- Auth and authorization applied per route.
- Validate inputs at the boundary.
- Consistent response and error shape.
- Pagination for list endpoints.
- Idempotency for workout sync and other retryable writes.

## Example response
```json
{
  "success": true,
  "data": {},
  "metadata": {
    "requestId": "request-id",
    "timestamp": "2026-01-01T00:00:00.000Z"
  }
}
```

## Example error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": []
  },
  "metadata": {
    "requestId": "request-id",
    "timestamp": "2026-01-01T00:00:00.000Z"
  }
}
```

## Endpoint families (illustrative)
- `/auth/*`
- `/users/me`
- `/fitness-profile`
- `/exercises`
- `/programs`
- `/programs/{id}/activate`
- `/workout-sessions`
- `/workout-sessions/{id}/sets`
- `/progress/metrics`
- `/progress/records`
- `/foods`
- `/meals`
- `/nutrition/logs`
- `/ai/coach`
- `/admin/exercises/enrichment`
- `/admin/dataset-releases`

### Staff access and programs

- `POST /staff/signup` redeems an invitation for a new staff account. The invitation supplies the role. `POST /staff/login` accepts phone and password and returns a staff role and session tokens for approved accounts. Valid credentials for a pending coach return HTTP 409.
- `POST /staff/coach-applications` accepts the same phone and password as member signup and an optional `details` object. It returns HTTP 204 and creates a pending coach. Required application details are `fullName`, `city`, `coachingMode`, `specialty`, `experienceYears`, and `bio`. `certificate` is optional self-reported text.
- `GET /staff/coach-applications/me` returns the signed-in coach's approval status and details. `PUT /staff/coach-applications/me` replaces the pending coach's details and returns HTTP 204. Use a session from `/auth/login` while pending.
- `GET /staff/coach-applications` lists pending requests and their `details` for admins and accepts `offset` and `limit`. `POST /staff/coach-applications/:id/approve` returns HTTP 409 if the application has no details. Existing approvals are preserved.
- `GET /staff/me` checks current membership. `GET /staff/programs?q=…&offset=0&limit=50` searches saved program titles and returns an array ordered newest first. The optional `offset` ranges from 0 to 100,000 and defaults to 0. The optional `limit` ranges from 1 to 50 and defaults to 50. `GET /staff/programs/:id` opens a saved program. Admins can read all staff programs. Coaches can read their own.
- `POST /staff/programs` saves a manually authored program owned by the authenticated staff account. Each row supplies a published exercise ID, day, sets and reps. Staff program storage is separate from member plans and subscriptions.
- `GET /staff/users` and `GET /staff/coaches` are admin-only directories. `GET /staff/students` returns only the authenticated coach's assigned members. All three accept the same `offset` and `limit` bounds as program search. Directory rows include only account ID, phone, profile name when available, and role.
- `POST /staff/coach-students` accepts `{ coachPhone, studentPhone, assigned }`. Only admins can set or remove a link between a coach and a non-staff member. Repeating the operation is safe. Members can be linked to more than one coach.

## Workout sync
- Include client-generated operation IDs.
- Use idempotency keys for retryable mutations.
- Server validates ownership and session state.
- Define merge/conflict behavior for edits, deletes, and duplicate submissions.
- Do not trust client totals; compute canonical totals server-side or validate.

## Member profile and programs

- `PUT /users/me/profile` requires a whole-kilogram `weightKg` within the supported profile range. Existing profiles may return `null` for weight until updated.
- `PUT /users/me/program` requires a verified member with a recorded profile weight. A missing weight returns HTTP 409. Existing programs remain readable through `GET /users/me/program`.

## API security
- Do not expose provider credentials.
- Use rate limits and request size limits.
- Validate ownership on every user-specific resource.
- Use role-based access for admin.
- Avoid logging sensitive payloads.
