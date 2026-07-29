import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { ComplaintForm } from './components/ComplaintForm'
import { CopilotChat } from './components/CopilotChat'
import { store } from './store'
import './styles.css'

// Keeps the page layout separate from the feature components.
function App() {
  return <main className="h-screen overflow-hidden bg-[#f4f7fb] p-3 sm:p-5 lg:p-7"><div className="app-shell"><ComplaintForm /><CopilotChat /></div></main>
}

// Provider makes the Redux complaint state available to every component.
createRoot(document.getElementById('root')!).render(<Provider store={store}><App /></Provider>)
