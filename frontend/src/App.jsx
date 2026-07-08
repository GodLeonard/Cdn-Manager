import { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { fetchHcps } from './store/hcpsSlice'
import { fetchInteractions } from './store/interactionsSlice'
import LogInteractionForm from './components/LogInteractionForm'
import ChatInterface from './components/ChatInterface'
import InteractionList from './components/InteractionList'

export default function App() {
  const dispatch = useDispatch()
  const [mode, setMode] = useState('form')

  useEffect(() => {
    dispatch(fetchHcps())
    dispatch(fetchInteractions())
  }, [dispatch])

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>AI-First CRM · HCP Module</h1>
          <p className="subtitle">Log Interaction Screen for field representatives</p>
        </div>
        <div className="mode-toggle" role="tablist" aria-label="Logging mode">
          <button
            role="tab"
            aria-selected={mode === 'form'}
            className={mode === 'form' ? 'active' : ''}
            onClick={() => setMode('form')}
          >
            📋 Structured Form
          </button>
          <button
            role="tab"
            aria-selected={mode === 'chat'}
            className={mode === 'chat' ? 'active' : ''}
            onClick={() => setMode('chat')}
          >
            💬 AI Chat Assistant
          </button>
        </div>
      </header>

      <main className="app-main">
        <section className="panel input-panel">
          {mode === 'form' ? <LogInteractionForm /> : <ChatInterface />}
        </section>
        <section className="panel list-panel">
          <InteractionList />
        </section>
      </main>
    </div>
  )
}
