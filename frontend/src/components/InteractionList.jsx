import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateInteraction, deleteInteraction } from '../store/interactionsSlice'

function EditRow({ interaction, onClose }) {
  const dispatch = useDispatch()
  const [summary, setSummary] = useState(interaction.summary)
  const [sentiment, setSentiment] = useState(interaction.sentiment)

  const save = async () => {
    await dispatch(updateInteraction({ id: interaction.id, data: { summary, sentiment } }))
    onClose()
  }

  return (
    <div className="edit-row">
      <textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} />
      <div className="edit-actions">
        <select value={sentiment} onChange={(e) => setSentiment(e.target.value)}>
          {['Positive', 'Neutral', 'Negative'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className="primary small" onClick={save}>
          Save
        </button>
        <button className="ghost small" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  )
}

export default function InteractionList() {
  const dispatch = useDispatch()
  const { items, status } = useSelector((state) => state.interactions)
  const [editingId, setEditingId] = useState(null)

  return (
    <div className="interaction-list">
      <h2>
        Recent Interactions <span className="count">{items.length}</span>
      </h2>
      {status === 'loading' && items.length === 0 && <p className="muted">Loading…</p>}
      {status !== 'loading' && items.length === 0 && (
        <p className="muted">No interactions logged yet. Use the form or the AI assistant.</p>
      )}
      <ul>
        {items.map((i) => (
          <li key={i.id} className="interaction-card">
            <div className="card-top">
              <strong>{i.hcp.name}</strong>
              <span className={`chip sentiment-${i.sentiment.toLowerCase()}`}>{i.sentiment}</span>
            </div>
            <div className="card-meta">
              #{i.id} · {i.interaction_type} · {i.interaction_date} ·{' '}
              <span className={`chip source-${i.source}`}>
                {i.source === 'chat' ? '💬 via AI chat' : '📋 via form'}
              </span>
            </div>
            {i.products_discussed && (
              <div className="card-line">
                <span className="label">Products:</span> {i.products_discussed}
              </div>
            )}
            {i.key_topics && (
              <div className="card-line">
                <span className="label">Topics:</span> {i.key_topics}
              </div>
            )}
            {editingId === i.id ? (
              <EditRow interaction={i} onClose={() => setEditingId(null)} />
            ) : (
              i.summary && <p className="card-summary">{i.summary}</p>
            )}
            {i.follow_up_date && (
              <div className="card-line followup">
                ⏰ Follow-up {i.follow_up_date}
                {i.follow_up_notes ? ` — ${i.follow_up_notes}` : ''}
              </div>
            )}
            <div className="card-actions">
              <button className="ghost small" onClick={() => setEditingId(i.id)}>
                Edit
              </button>
              <button className="ghost small danger" onClick={() => dispatch(deleteInteraction(i.id))}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
