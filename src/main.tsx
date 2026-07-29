import React, { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { Bot, CalendarDays, ChevronDown, FileText, FlaskConical, Paperclip, RotateCcw, Save, Send, ShieldCheck, Sparkles, X } from 'lucide-react'
import './styles.css'
import { hydrateComplaint, resetComplaint, toBackendPayload, updateComplaintField, updateRiskField, useAppDispatch, useAppSelector, store, type BackendComplaint } from './store'
import { extractComplaint, saveComplaint, sendAiMessage } from './api/complaintApi'

type FieldProps = { label: string; type?: 'text' | 'date' | 'select'; value?: string; onChange?: (v: string) => void }
const waiting = 'Awaiting AI extraction...'

function Field({ label, type = 'text', value = '', onChange }: FieldProps) {
  return <label className="field"><span>{label}</span><div className="input-wrap"><input type={type === 'date' ? 'text' : 'text'} value={value} placeholder={waiting} onChange={e => onChange?.(e.target.value)} /><>{type === 'date' && <CalendarDays size={15} />}{type === 'select' && <ChevronDown size={16} />}</></div></label>
}

function App() {
  const uploadRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [extracting, setExtracting] = useState(false)
  const [progress, setProgress] = useState(0)
  const [chat, setChat] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([])
  const dispatch = useAppDispatch()
  const complaint = useAppSelector(state => state.complaint)
  const form = complaint.details
  const risk = complaint.risk
  const hasIntake = Boolean(form.product || form.description || form.batch)

  const update = (key: string) => (value: string) => dispatch(updateComplaintField({ key, value }))
  const updateRisk = (key: string) => (value: string) => dispatch(updateRiskField({ key, value }))
  const processFile = async (selected?: File) => {
    if (!selected) return
    setFile(selected); setExtracting(true); setProgress(25)
    try {
      setProgress(55)
      const response = await extractComplaint(selected)
      const extracted: BackendComplaint | undefined = 'complaint_id' in response ? response : response.complaint ?? response.data
      if (!extracted) throw new Error('The extraction response did not include complaint data.')
      setProgress(100); dispatch(hydrateComplaint(extracted))
      setMessages(m => [...m, { role: 'ai', text: 'Document analysis complete. I extracted the complaint details and populated the editable form.' }])
    } catch (error) {
      setMessages(m => [...m, { role: 'ai', text: `Unable to extract that document. ${error instanceof Error ? error.message : 'Please try again.'}` }])
      setFile(null)
    } finally { setExtracting(false) }
  }
  const send = async () => {
    if (!chat.trim()) return
    const text = chat.trim(); setMessages(m => [...m, { role: 'user', text }]); setChat('')
    setIsSending(true)
    try {
      const response = await sendAiMessage(text, toBackendPayload(complaint))
      const updatedComplaint = response.complaint ?? response.data
      if (updatedComplaint) dispatch(hydrateComplaint(updatedComplaint))
      setMessages(m => [...m, { role: 'ai', text: response.reply ?? response.message ?? 'I received your request and updated the available complaint information.' }])
    } catch (error) {
      setMessages(m => [...m, { role: 'ai', text: `Unable to reach the AI service. ${error instanceof Error ? error.message : 'Please try again.'}` }])
    } finally { setIsSending(false) }
  }
  const commit = async () => {
    setIsSaving(true)
    try {
      const saved = await saveComplaint(toBackendPayload(complaint))
      dispatch(hydrateComplaint(saved))
      setMessages(m => [...m, { role: 'ai', text: `Complaint ${saved.complaint_id || 'record'} was committed successfully.` }])
    } catch (error) {
      setMessages(m => [...m, { role: 'ai', text: `Unable to save complaint. ${error instanceof Error ? error.message : 'Please try again.'}` }])
    } finally { setIsSaving(false) }
  }
  const reset = () => { dispatch(resetComplaint()); setFile(null); setProgress(0); setExtracting(false); setMessages([]) }

  return <main className="h-screen overflow-hidden bg-[#f4f7fb] p-3 sm:p-5 lg:p-7"><div className="app-shell">
    <section className="panel complaint-panel">
      <div className="panel-head"><div><h1>Log Customer Complaint</h1><p>API &amp; FDF Quality Assurance Module</p></div><div className="status">Pending Triage</div></div>
      <div className="form-content">
        <FormSection index="1" title="Origin & Customer Details"><Field label="Complaint Source" value={form.source} onChange={update('source')} /><Field label="Customer Name" value={form.customer} onChange={update('customer')} /></FormSection>
        <FormSection index="2" title="Product & Batch Identification"><Field label="Product Name" value={form.product} onChange={update('product')} /><Field label="Product Strength/Grade" value={form.grade} onChange={update('grade')} /><Field label="Batch/Lot Number" value={form.batch} onChange={update('batch')} /><Field label="Manufacturing Date" type="date" value={form.mfg} onChange={update('mfg')} /><Field label="Expiry Date" type="date" value={form.expiry} onChange={update('expiry')} /><Field label="Quantity Affected" value={form.quantity} onChange={update('quantity')} /></FormSection>
        <FormSection index="3" title="Complaint Details"><Field label="Complaint Type" value={form.type} onChange={update('type')} /><Field label="Complaint Date" type="date" value={form.date} onChange={update('date')} /><label className="field full"><span>Detailed Complaint Description</span><textarea placeholder={waiting} value={form.description} onChange={e => update('description')(e.target.value)} /></label></FormSection>
        <FormSection index="4" title="Initial Assessment & Priority"><Field label="Initial Severity" type="select" value={form.severity} onChange={update('severity')} /><Field label="Priority" type="select" value={form.priority} onChange={update('priority')} /></FormSection>
        {hasIntake && <section className="risk-card"><div className="risk-title"><ShieldCheck size={19} />AI Copilot Risk Assessment</div><div className="risk-grid"><Field label="Severity (Suggested)" type="select" value={risk.severity} onChange={updateRisk('severity')} /><Field label="Suggested Next Action" value={risk.nextAction} onChange={updateRisk('nextAction')} /></div><label className="field risk-text"><span>Initial Risk Assessment</span><textarea value={risk.rationale} onChange={e => updateRisk('rationale')(e.target.value)} /></label><label className="field risk-text"><span>Action Plan</span><textarea value={risk.actionPlan} onChange={e => updateRisk('actionPlan')(e.target.value)} /></label></section>}
      </div>
      <div className="form-actions"><button className="button secondary" onClick={reset}><RotateCcw size={16} />Reset</button><button className="button primary" onClick={commit} disabled={isSaving}>{isSaving ? 'Saving…' : hasIntake ? 'Commit to QMS Ledger' : 'Save Complaint'}<Save size={16} /></button></div>
    </section>
    <section className="panel ai-panel">
      <div className="ai-title"><FlaskConical size={23} /><div><h2>AIVOA Copilot</h2><p>Drop complaint files or paste text below.</p></div><i className="online" /></div>
      <input ref={uploadRef} type="file" accept=".pdf,.doc,.docx,.txt,.eml" className="hidden" onChange={e => processFile(e.target.files?.[0])} />
      <div className="conversation">
        {!hasIntake && !extracting && <div className="welcome"><Bot size={22} /><p><b>How can I help with this complaint?</b><br />Paste complaint details below or attach a document. I will fill the form automatically.</p></div>}
        {file && !extracting && <div className="file-message"><FileText size={23} /><div><b>{file.name}</b><span>Complaint document</span></div><X size={16} onClick={() => setFile(null)} /></div>}
        {extracting && <div className="progress-section"><h3>Extracting complaint details</h3><div className="progress-line"><div style={{ width: `${progress}%` }} /><b>{progress}%</b></div><p>Analyzing the document and preparing editable form fields…</p></div>}
        {messages.map((m, i) => <div className={`message ${m.role}`} key={i}>{m.text}</div>)}
        {isSending && <div className="message ai">AIVOA Copilot is thinking…</div>}
      </div>
      <div className="chat-box"><button className="attach" onClick={() => uploadRef.current?.click()} aria-label="Attach document"><Paperclip size={20} /></button><input disabled={isSending} value={chat} onChange={e => setChat(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Type a message or paste a complaint..." /><button className="send" disabled={isSending} onClick={send} aria-label="Send message"><Send size={19} /></button></div><p className="disclaimer">Powered by AIVOA Copilot · AI responses may contain errors.</p>
    </section>
  </div></main>
}

function FormSection({ index, title, children }: { index: string; title: string; children: React.ReactNode }) { return <section className="form-section"><h3><span>{index}.</span>{title}</h3><div className="fields-grid">{children}</div></section> }
createRoot(document.getElementById('root')!).render(<Provider store={store}><App /></Provider>)
