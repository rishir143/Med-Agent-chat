# AIVOA Complaint Intake UI

## Code structure

- `src/components/ComplaintForm.tsx` — editable complaint form and risk assessment.
- `src/components/CopilotChat.tsx` — attachment picker, chat messages, and the AI request.
- `src/components/Field.tsx` — reusable form field components.
- `src/store.ts` — Redux state plus backend-to-UI mapping.
- `src/api/complaintApi.ts` — the only HTTP request in the project.

## AI request flow

Clicking **Send** makes one request: `POST /api/ai/query`.
It sends `FormData` with `message`, optional `file`, and `complaint` (the current Redux values serialized as JSON). The backend responds with a `reply` and optionally the updated backend complaint object. When `complaint` is returned, Redux updates the form automatically.
