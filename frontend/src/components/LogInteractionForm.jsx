import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createInteraction, clearSaveStatus } from '../store/interactionsSlice'

const today = () => new Date().toISOString().slice(0, 10)

const emptyForm = () => ({
  hcp_id: '',
  interaction_type: 'Meeting',
  interaction_date: today(),
  products_discussed: '',
  key_topics: '',
  sentiment: 'Neutral',
  summary: '',
  notes: '',
  follow_up_date: '',
  follow_up_notes: '',
})

export default function LogInteractionForm() {
  const dispatch = useDispatch()
  const hcps = useSelector((state) => state.hcps.items)
  const { saveStatus, error } = useSelector((state) => state.interactions)
  const [form, setForm] = useState(emptyForm())

  const set = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value })
    if (saveStatus !== 'idle') dispatch(clearSaveStatus())
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      hcp_id: Number(form.hcp_id),
      follow_up_date: form.follow_up_date || null,
    }
    const result = await dispatch(createInteraction(payload))
    if (createInteraction.fulfilled.match(result)) setForm(emptyForm())
  }

  return (
    <form className="log-form" onSubmit={handleSubmit}>
      <h2>Log Interaction</h2>

      <div className="form-row">
        <label>
          Healthcare Professional *
          <select value={form.hcp_id} onChange={set('hcp_id')} required>
            <option value="">Select an HCP…</option>
            {hcps.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} — {h.specialty}, {h.organization}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="form-row two-col">
        <label>
          Interaction Type
          <select value={form.interaction_type} onChange={set('interaction_type')}>
            {['Meeting', 'Call', 'Email', 'Conference', 'Virtual'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Date *
          <input type="date" value={form.interaction_date} onChange={set('interaction_date')} required />
        </label>
      </div>

      <div className="form-row two-col">
        <label>
          Products Discussed
          <input
            type="text"
            placeholder="e.g. CardioMax, NeuroCare"
            value={form.products_discussed}
            onChange={set('products_discussed')}
          />
        </label>
        <label>
          Key Topics
          <input
            type="text"
            placeholder="e.g. phase III results, dosing"
            value={form.key_topics}
            onChange={set('key_topics')}
          />
        </label>
      </div>

      <div className="form-row">
        <label>
          HCP Sentiment
          <div className="sentiment-group" role="radiogroup">
            {['Positive', 'Neutral', 'Negative'].map((s) => (
              <button
                key={s}
                type="button"
                className={`sentiment ${s.toLowerCase()} ${form.sentiment === s ? 'selected' : ''}`}
                onClick={() => setForm({ ...form, sentiment: s })}
              >
                {s === 'Positive' ? '😊' : s === 'Neutral' ? '😐' : '😟'} {s}
              </button>
            ))}
          </div>
        </label>
      </div>

      <div className="form-row">
        <label>
          Summary *
          <textarea
            rows={3}
            placeholder="Concise summary of the interaction…"
            value={form.summary}
            onChange={set('summary')}
            required
          />
        </label>
      </div>

      <div className="form-row">
        <label>
          Additional Notes
          <textarea rows={2} value={form.notes} onChange={set('notes')} />
        </label>
      </div>

      <div className="form-row two-col">
        <label>
          Follow-up Date
          <input type="date" value={form.follow_up_date} onChange={set('follow_up_date')} />
        </label>
        <label>
          Follow-up Notes
          <input
            type="text"
            placeholder="e.g. send trial data"
            value={form.follow_up_notes}
            onChange={set('follow_up_notes')}
          />
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="primary" disabled={saveStatus === 'saving'}>
          {saveStatus === 'saving' ? 'Saving…' : 'Log Interaction'}
        </button>
        {saveStatus === 'saved' && <span className="status ok">✓ Interaction logged</span>}
        {saveStatus === 'failed' && <span className="status err">✗ {error}</span>}
      </div>
    </form>
  )
}
