import { RotateCcw, Save, ShieldCheck } from 'lucide-react'
import { resetComplaint, updateComplaintField, updateRiskField, useAppDispatch, useAppSelector } from '../store'
import { Field, FormSection } from './Field'

export function ComplaintForm() {
  // Read form data from Redux. This lets AI results and manual edits use the same data.
  const dispatch = useAppDispatch()
  const { details, risk } = useAppSelector(state => state.complaint)
  const hasIntake = Boolean(details.product || details.description || details.batch)
  // Small helper functions keep every input's Redux update consistent.
  const update = (key: string) => (value: string) => dispatch(updateComplaintField({ key, value }))
  const updateRisk = (key: string) => (value: string) => dispatch(updateRiskField({ key, value }))

  return <section className="panel complaint-panel">
    <div className="panel-head"><div><h1>Log Customer Complaint</h1><p>API &amp; FDF Quality Assurance Module</p></div><div className="status">Pending Triage</div></div>
    <div className="form-content">
      <FormSection index="1" title="Origin & Customer Details"><Field label="Complaint Source" value={details.source} onChange={update('source')} /><Field label="Customer Name" value={details.customer} onChange={update('customer')} /></FormSection>
      <FormSection index="2" title="Product & Batch Identification"><Field label="Product Name" value={details.product} onChange={update('product')} /><Field label="Product Strength/Grade" value={details.grade} onChange={update('grade')} /><Field label="Batch/Lot Number" value={details.batch} onChange={update('batch')} /><Field label="Manufacturing Date" type="date" value={details.mfg} onChange={update('mfg')} /><Field label="Expiry Date" type="date" value={details.expiry} onChange={update('expiry')} /><Field label="Quantity Affected" value={details.quantity} onChange={update('quantity')} /></FormSection>
      <FormSection index="3" title="Complaint Details"><Field label="Complaint Type" value={details.type} onChange={update('type')} /><Field label="Complaint Date" type="date" value={details.date} onChange={update('date')} /><label className="field full"><span>Detailed Complaint Description</span><textarea placeholder="Awaiting AI extraction..." value={details.description} onChange={event => update('description')(event.target.value)} /></label></FormSection>
      
      <FormSection index="4" title="Initial Assessment & Priority"><Field label="Initial Severity" type="select" value={details.severity} onChange={update('severity')} /><Field label="Priority" type="select" value={details.priority} onChange={update('priority')} /></FormSection>
      {/* AI risk fields are only useful after complaint data has been entered or returned by the API. */}
      {hasIntake && <RiskAssessment risk={risk} onChange={updateRisk} />}
    </div>
    <div className="form-actions"><button className="button secondary" onClick={() => dispatch(resetComplaint())}><RotateCcw size={16} />Reset</button><button className="button primary">{hasIntake ? 'Commit to QMS Ledger' : 'Save Complaint'}<Save size={16} /></button></div>
  </section>
}

function RiskAssessment({ risk, onChange }: { risk: Record<string, string>; onChange: (key: string) => (value: string) => void }) {
  return <section className="risk-card">
    <div className="risk-title"><ShieldCheck size={19} />AI Copilot Risk Assessment</div>
    <div className="risk-grid"><Field label="Severity (Suggested)" type="select" value={risk.severity} onChange={onChange('severity')} /><Field label="Suggested Next Action" value={risk.nextAction} onChange={onChange('nextAction')} /></div>
    <label className="field risk-text"><span>Initial Risk Assessment</span><textarea value={risk.rationale} onChange={event => onChange('rationale')(event.target.value)} /></label>
    <label className="field risk-text"><span>Action Plan</span><textarea value={risk.actionPlan} onChange={event => onChange('actionPlan')(event.target.value)} /></label>
  </section>
}
