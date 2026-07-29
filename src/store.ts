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

// Empty state used on first load and after the user presses Reset.
const initialState: ComplaintState = { complaintId: '', details: {}, risk: {} }

const complaintSlice = createSlice({
  name: 'complaint',
  initialState,
  reducers: {
    // Converts the backend's snake_case response into the UI's short field keys.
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
    // Handles any normal complaint field edit without making a backend request.
    updateComplaintField: (state, action: PayloadAction<{ key: string; value: string }>) => {
      state.details[action.payload.key] = action.payload.value
    },
    // Keeps severity in both the form and risk assessment in sync.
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

/** Converts editable UI state back into the exact backend JSON contract for the POST body. */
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
