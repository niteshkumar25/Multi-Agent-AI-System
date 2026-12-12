import { createSlice } from "@reduxjs/toolkit";

const messageSlice = createSlice({
  name: "message",
  initialState: {
    messages: [],
    artifacts: [],
    artifactPanelOpen: false,
    artifactPanelMinimized: false,
  },
  reducers: {
    setMessages: (state, action) => {
      state.messages = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    clearMessages: (state) => {
      state.messages = [];
    },
    
    // ✅ Updated to handle { artifacts, autoOpen }
    setArtifacts: (state, action) => {
      const { artifacts, autoOpen } = action.payload;
      state.artifacts = artifacts || [];
      
      // Auto-open only if requested (e.g., when generating a new response)
      if (autoOpen && state.artifacts.length > 0) {
        state.artifactPanelOpen = true;
        state.artifactPanelMinimized = false;
      }
    },

    openArtifactPanel: (state) => {
      state.artifactPanelOpen = true;
      state.artifactPanelMinimized = false;
    },
    closeArtifactPanel: (state) => {
      state.artifactPanelOpen = false;
      state.artifactPanelMinimized = false;
    },
    toggleArtifactPanelMinimized: (state) => {
      state.artifactPanelMinimized = !state.artifactPanelMinimized;
    },
  },
});

export const {
  setMessages,
  addMessage,
  clearMessages,
  setArtifacts,
  openArtifactPanel,
  closeArtifactPanel,
  toggleArtifactPanelMinimized,
} = messageSlice.actions;

export default messageSlice.reducer;