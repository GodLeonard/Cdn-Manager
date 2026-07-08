import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '../api/client'

export const fetchInteractions = createAsyncThunk('interactions/fetch', () =>
  api.getInteractions()
)

export const createInteraction = createAsyncThunk('interactions/create', (data) =>
  api.createInteraction(data)
)

export const updateInteraction = createAsyncThunk('interactions/update', ({ id, data }) =>
  api.updateInteraction(id, data)
)

export const deleteInteraction = createAsyncThunk('interactions/delete', async (id) => {
  await api.deleteInteraction(id)
  return id
})

const interactionsSlice = createSlice({
  name: 'interactions',
  initialState: { items: [], status: 'idle', error: null, saveStatus: 'idle' },
  reducers: {
    clearSaveStatus(state) {
      state.saveStatus = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInteractions.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
      .addCase(createInteraction.pending, (state) => {
        state.saveStatus = 'saving'
        state.error = null
      })
      .addCase(createInteraction.fulfilled, (state, action) => {
        state.saveStatus = 'saved'
        state.items.unshift(action.payload)
      })
      .addCase(createInteraction.rejected, (state, action) => {
        state.saveStatus = 'failed'
        state.error = action.error.message
      })
      .addCase(updateInteraction.fulfilled, (state, action) => {
        const idx = state.items.findIndex((i) => i.id === action.payload.id)
        if (idx !== -1) state.items[idx] = action.payload
      })
      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.items = state.items.filter((i) => i.id !== action.payload)
      })
  },
})

export const { clearSaveStatus } = interactionsSlice.actions
export default interactionsSlice.reducer
