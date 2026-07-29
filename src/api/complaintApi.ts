import type { BackendComplaint, ComplaintPayload } from '../store'

// Read the backend origin from .env. Empty means use the same origin as the frontend.
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? ''

export type AiQueryResponse = {
  reply: string
  complaint?: BackendComplaint
}

// The only backend request used by the frontend.
// FormData allows JSON text and an optional binary file in one POST request.
export async function sendAiQuery(message: string, file: File | null, complaint: ComplaintPayload): Promise<AiQueryResponse> {
  const formData = new FormData()
  formData.append('message', message) // User's current chat prompt.
  formData.append('complaint', JSON.stringify(complaint)) // Latest editable Redux complaint data.
  if (file) formData.append('file', file)

  const response = await fetch(`${apiBaseUrl}/api/ai/query`, { method: 'POST', body: formData })
  // Surface non-2xx backend responses in the AI chat instead of silently failing.
  if (!response.ok) throw new Error(`Request failed (${response.status})`)
  return response.json()
}
