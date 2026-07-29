import { configureStore, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux'

export type BackendComplaint = {
  complaint_id: string
  complaint_details: {
    complaint_source: string
    product_name: string
    product_strength_grade: string
    batch_lot_number: string
    affected_quantity: string
    defect_description: string
    manufacturing_date: string
    expiry_date: string
  }
  risk_assessment: {
    severity_level: string
    recommended_route: string
    action_plan: string
    risk_rationale: string
  }
}

type ComplaintState = {
  complaintId: string
  details: Record<string, string>
  risk: Record<string, string>
}

export type ComplaintPayload = BackendComplaint

const initialState: ComplaintState = { complaintId: '', details: {}, risk: {} }

const complaintSlice = createSlice({
  name: 'complaint',
  initialState,
  reducers: {
    // Use this action with the JSON returned from the complaint-intake API.
    hydrateComplaint: (_state, action: PayloadAction<BackendComplaint>): ComplaintState => {
      const { complaint_details: details, risk_assessment: risk } = action.payload
      return {
        complaintId: action.payload.complaint_id,
        details: {
          source: details.complaint_source,
          product: details.product_name,
          grade: details.product_strength_grade,
          batch: details.batch_lot_number,
          quantity: details.affected_quantity,
          description: details.defect_description,
          mfg: details.manufacturing_date,
          expiry: details.expiry_date,
          type: 'Product quality complaint',
          severity: risk.severity_level,
          priority: risk.severity_level === 'Critical' || risk.severity_level === 'Major' ? 'High' : 'Medium',
        },
        risk: {
          severity: risk.severity_level,
          nextAction: risk.recommended_route,
          actionPlan: risk.action_plan,
          rationale: risk.risk_rationale,
        },
      }
    },
    updateComplaintField: (state, action: PayloadAction<{ key: string; value: string }>) => {
      state.details[action.payload.key] = action.payload.value
    },
    updateRiskField: (state, action: PayloadAction<{ key: string; value: string }>) => {
      state.risk[action.payload.key] = action.payload.value
      if (action.payload.key === 'severity') state.details.severity = action.payload.value
    },
    resetComplaint: () => initialState,
  },
})

export const { hydrateComplaint, resetComplaint, updateComplaintField, updateRiskField } = complaintSlice.actions
export const store = configureStore({ reducer: { complaint: complaintSlice.reducer } })
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector

/** Converts the editable Redux state back to the API's contract for POST requests. */
export function toBackendPayload(complaint: ComplaintState): ComplaintPayload {
  return {
    complaint_id: complaint.complaintId,
    complaint_details: {
      complaint_source: complaint.details.source || '',
      product_name: complaint.details.product || '',
      product_strength_grade: complaint.details.grade || '',
      batch_lot_number: complaint.details.batch || '',
      affected_quantity: complaint.details.quantity || '',
      defect_description: complaint.details.description || '',
      manufacturing_date: complaint.details.mfg || '',
      expiry_date: complaint.details.expiry || '',
    },
    risk_assessment: {
      severity_level: complaint.risk.severity || complaint.details.severity || '',
      recommended_route: complaint.risk.nextAction || '',
      action_plan: complaint.risk.actionPlan || '',
      risk_rationale: complaint.risk.rationale || '',
    },
  }
}

// Development fixture mirroring the current backend response contract.
export const sampleBackendComplaint: BackendComplaint = {
  complaint_id: 'CMP-2026-00892',
  complaint_details: {
    complaint_source: 'Apollo Pharmacy', product_name: 'Amoxicillin Capsules', product_strength_grade: '500 mg',
    batch_lot_number: 'BMX24602', affected_quantity: '48 capsules',
    defect_description: 'Several capsules were discolored and showed dark spots after opening the blister pack.',
    manufacturing_date: '2024-03-15', expiry_date: '2026-03-14',
  },
  risk_assessment: {
    severity_level: 'Major', recommended_route: 'Route to QA Investigation',
    action_plan: 'Quarantine the affected stock, initiate retention-sample testing, and arrange a customer replacement.',
    risk_rationale: 'Capsule discoloration may indicate degradation or storage-related contamination and requires batch-level investigation.',
  },
}
