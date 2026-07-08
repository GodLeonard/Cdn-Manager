import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '../api/client'
import { fetchInteractions } from './interactionsSlice'

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (message, { getState, dispatch }) => {
    const { threadId } = getState().chat
    const response = await api.sendChat(message, threadId)
    // the agent may have logged/edited interactions — refresh the list
    dispatch(fetchInteractions())
    return response
  }
)

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    threadId: `thread-${Date.now()}`,
    messages: [
      {
        role: 'assistant',
        content:
          "Hi! I'm your CRM assistant. Tell me about an HCP interaction and I'll log it — e.g. \"Met Dr. Chen today, discussed CardioMax phase III results, she was very receptive. Follow up next Friday with the trial data.\"",
        toolCalls: [],
      },
    ],
    status: 'idle',
    error: null,
  },
  reducers: {
    resetChat(state) {
      state.threadId = `thread-${Date.now()}`
      state.messages = state.messages.slice(0, 1)
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state, action) => {
        state.status = 'loading'
        state.error = null
        state.messages.push({ role: 'user', content: action.meta.arg, toolCalls: [] })
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.status = 'idle'
        state.messages.push({
          role: 'assistant',
          content: action.payload.reply,
          toolCalls: action.payload.tool_calls,
        })
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.status = 'idle'
        state.error = action.error.message
        state.messages.push({
          role: 'assistant',
          content: `⚠️ ${action.error.message}`,
          toolCalls: [],
          isError: true,
        })
      })
  },
})

export const { resetChat } = chatSlice.actions
export default chatSlice.reducer
