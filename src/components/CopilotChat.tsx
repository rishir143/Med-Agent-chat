import { useRef, useState } from 'react'
import { Bot, FileText, FlaskConical, Paperclip, Send, X } from 'lucide-react'
import { sendAiQuery } from '../api/complaintApi'
import { hydrateComplaint, toBackendPayload, useAppDispatch, useAppSelector } from '../store'

type Message = { role: 'user' | 'ai'; text: string }

export function CopilotChat() {
  // Local UI state is used for the temporary attachment and chat history.
  const uploadRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [isSending, setIsSending] = useState(false)
  // Redux holds the actual complaint data that must travel with every AI request.
  const dispatch = useAppDispatch()
  const complaint = useAppSelector(state => state.complaint)
  const hasIntake = Boolean(complaint.details.product || complaint.details.description || complaint.details.batch)

  // This is the only backend request: prompt + optional file + current Redux form state.
  const send = async () => {
    // Do not submit an empty request unless a file was selected.
    if (!text.trim() && !file) return
    const message = text.trim()
    if (message) setMessages(current => [...current, { role: 'user', text: message }])
    setText(''); setIsSending(true)
    try {
      // Convert UI field names to the backend JSON contract, then send all data together.
      const response = await sendAiQuery(message, file, toBackendPayload(complaint))
      // The backend may return revised/extracted fields; hydrate Redux when it does.
      if (response.complaint) dispatch(hydrateComplaint(response.complaint))
      setMessages(current => [...current, { role: 'ai', text: response.reply }])
      setFile(null)
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Please try again.'
      setMessages(current => [...current, { role: 'ai', text: `Unable to reach the AI service. ${detail}` }])
    } finally { setIsSending(false) }
  }

  return <section className="panel ai-panel">
    <div className="ai-title"><FlaskConical size={23} /><div><h2>AIVOA Copilot</h2><p>Attach a complaint file or paste text below.</p></div><i className="online" /></div>
    {/* Selecting a file does not call the API. It is sent with the next chat message. */}
    <input ref={uploadRef} type="file" accept=".pdf,.doc,.docx,.txt,.eml" className="hidden" onChange={event => setFile(event.target.files?.[0] ?? null)} />
    <div className="conversation">
      {!hasIntake && <div className="welcome"><Bot size={22} /><p><b>How can I help with this complaint?</b><br />Paste complaint details or attach a document. I will fill the form automatically.</p></div>}
      {file && <div className="file-message"><FileText size={23} /><div><b>{file.name}</b><span>Will be sent with your next message</span></div><X size={16} onClick={() => setFile(null)} /></div>}
      {messages.map((message, index) => <div className={`message ${message.role}`} key={index}>{message.text}</div>)}
      {isSending && <div className="message ai">AIVOA Copilot is thinking…</div>}
    </div>
    <div className="chat-box"><button className="attach" onClick={() => uploadRef.current?.click()} aria-label="Attach document"><Paperclip size={20} /></button><input disabled={isSending} value={text} onChange={event => setText(event.target.value)} onKeyDown={event => event.key === 'Enter' && send()} placeholder="Type a message or paste a complaint..." /><button className="send" disabled={isSending} onClick={send} aria-label="Send message"><Send size={19} /></button></div>
    <p className="disclaimer">Powered by AIVOA Copilot · AI responses may contain errors.</p>
  </section>
}
