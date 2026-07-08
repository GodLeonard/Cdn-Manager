import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { sendMessage, resetChat } from '../store/chatSlice'

export default function ChatInterface() {
  const dispatch = useDispatch()
  const { messages, status } = useSelector((state) => state.chat)
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, status])

  const handleSend = (e) => {
    e.preventDefault()
    const text = input.trim()
    if (!text || status === 'loading') return
    dispatch(sendMessage(text))
    setInput('')
  }

  return (
    <div className="chat">
      <div className="chat-header">
        <h2>AI Chat Assistant</h2>
        <button className="ghost" onClick={() => dispatch(resetChat())}>
          ↺ New conversation
        </button>
      </div>

      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role} ${m.isError ? 'error' : ''}`}>
            <div className="bubble-content">{m.content}</div>
            {m.toolCalls?.length > 0 && (
              <div className="tool-badges">
                {m.toolCalls.map((t, j) => (
                  <span key={j} className="tool-badge">
                    🛠 {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {status === 'loading' && (
          <div className="bubble assistant typing">
            <span className="dot" />
            <span className="dot" />
            <span className="dot" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form className="chat-input" onSubmit={handleSend}>
        <input
          type="text"
          placeholder='Describe an interaction… e.g. "Called Dr. Patel about OncoBoost dosing, went well"'
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={status === 'loading'}
        />
        <button type="submit" className="primary" disabled={status === 'loading' || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  )
}
