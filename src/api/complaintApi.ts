import type { BackendComplaint, ComplaintPayload } from '../store'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? ''

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error((await response.text()) || `Request failed (${response.status})`)
  return response.json() as Promise<T>
}

export type AiChatResponse = {
  reply?: string
  message?: string
  // If the AI extracted/revised fields, return either of these fields using the backend payload contract.
  complaint?: BackendComplaint
  data?: BackendComplaint
}

/** POSTs a chat prompt and the current editable complaint context to the AI backend. */
export function sendAiMessage(message: string, complaint: ComplaintPayload) {
  return post<AiChatResponse>('/api/ai/chat', { message, complaint })
}

/** POSTs the normalized complaint and risk assessment to persist/commit it. */
export function saveComplaint(complaint: ComplaintPayload) {
  return post<BackendComplaint>('/api/complaints', complaint)
}

export type ExtractionResponse = BackendComplaint | { complaint?: BackendComplaint; data?: BackendComplaint }

/** Uploads a complaint document for extraction. The server should return the backend complaint JSON. */
export async function extractComplaint(file: File): Promise<ExtractionResponse> {
  const body = new FormData()
  body.append('file', file)
  const response = await fetch(`${apiBaseUrl}/api/ai/extract`, { method: 'POST', body })
  if (!response.ok) throw new Error((await response.text()) || `Extraction failed (${response.status})`)
  return response.json() as Promise<ExtractionResponse>
}
