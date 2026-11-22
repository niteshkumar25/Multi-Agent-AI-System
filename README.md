# Multi-Agent AI System

A chat application where an LLM router sends each message to a specialised agent. Users sign in with Google, chat in a React interface, and can get answers based on live web search. The backend is a gateway plus three Node.js services.

> **Status: work in progress.** The router, chat agent, search agent, authentication and conversation history work. The coding, PPT, PDF and vision agents are placeholders. See [Status](#status) and [Roadmap](#roadmap).

## What works today

- Google sign-in (Firebase), with server-side sessions stored in Redis
- Conversations and message history saved in MongoDB
- An LLM router (LangGraph) that picks an agent for each message
- A chat agent with conversation memory (last 20 messages cached in Redis)
- A search agent that calls Tavily and gives the results to the chat agent, which answers using only those results
- A React + Redux Toolkit chat interface

## Architecture

```
React + Redux Toolkit (Vite)
        |
   API Gateway (Express)       checks the session in Redis, proxies requests,
        |                      adds an x-user-id header
   +----+---------------+
   |                    |                   |
Auth service      Chat service        Agent service
Firebase Admin    Conversations,      LangGraph: router, chat, search
MongoDB (users)   messages (MongoDB)  Groq LLM, Tavily, Redis memory
Redis (sessions)
```

### Agent graph

```
start -> router -> chat -> end
            \-> search -> chat -> end
(coding, ppt, pdf, vision: empty nodes, not implemented)
```

- The graph state holds `prompt`, `conversationId`, `agent`, `searchResults`, `images` and `aiResponse`.
- The router asks the LLM to choose one of six agent names. Unrecognised output falls back to `chat`. If the client already names an agent, the router skips the LLM call.
- Groq (`openai/gpt-oss-120b`) handles routing, chat and search. A Gemini model is configured for the coding agent, which is not built yet.

## Services

| Folder | Role |
| --- | --- |
| `frontend/` | React, Redux Toolkit, Vite chat interface |
| `backend/gateway/` | Single entry point: CORS, session check, proxy to the services |
| `backend/services/auth/` | Verifies the Firebase ID token, creates the user, creates and deletes sessions |
| `backend/services/Chat/` | Stores and returns conversations and messages |
| `backend/services/agent/` | LangGraph graph, agents, Redis conversation memory |
| `backend/shared/redis/` | Shared Redis client |

## Tech stack

JavaScript (Node.js, Express.js), React, Redux Toolkit, Vite, LangGraph, LangChain, Groq, Tavily, Firebase (Auth and Admin), MongoDB (Mongoose), Redis, Docker Compose (Redis only).

## Running locally

Requirements: Node.js, a MongoDB database, Redis, a Firebase project with Google sign-in enabled, and API keys for Groq, Google AI and Tavily.

1. Start Redis:
   ```bash
   cd backend
   docker compose up -d
   ```
2. In each of `backend/gateway`, `backend/services/auth`, `backend/services/Chat` and `backend/services/agent`, create a `.env` file (see below), then run:
   ```bash
   npm install
   npm run dev
   ```
   Every service defaults to port 8000, so give each one its own `PORT`.
3. Put your Firebase service account key in `backend/services/auth/serviceAccountKey.json` (it is git-ignored).
4. Start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Environment variables

| Where | Variables |
| --- | --- |
| Gateway | `PORT`, `FRONTEND_URL`, `AUTHSERVICE_URL`, `CHATSERVICE_URL`, `AGETSERVICE_URL`, `REDIS_URL` |
| Auth service | `PORT`, `MONGO_URI`, `REDIS_URL` |
| Chat service | `PORT`, `MONGO_URI` |
| Agent service | `PORT`, `MONGO_URI`, `CHATSERVICE_URL`, `REDIS_URL`, `GROQ_API_KEY`, `GOOGLE_API_KEY`, `TAVILY_API_KEY` |
| Frontend | `VITE_SERVER_URL` (the gateway URL), `VITE_FIREBASE_API_KEY` |

`AGETSERVICE_URL` is spelled that way in the code.

## Status

| Area | State |
| --- | --- |
| Authentication, sessions, conversation history | Working |
| Router, chat agent, search agent | Working |
| React chat interface | Working |
| Coding, PPT, PDF, vision agents | Placeholders (empty nodes) |
| Streaming responses | Not built |
| Retrieval over uploaded documents (vector database) | Not built |
| Automated tests | Not built |
| Dockerfiles and deployment | Not built (`docker-compose.yml` starts Redis only) |

## Known issues

- Replies are returned as one JSON response after the whole graph finishes.
- The memory loader requests messages from the chat service before it checks Redis, so the cache does not save a request yet.
- The session cookie is set with `secure: false` for local development. It must be `true` behind HTTPS.
- The router uses the raw LLM text as the agent name. Structured output with validation would be safer.

## Roadmap

1. Check Redis first in the memory loader.
2. Stream tokens to the UI (LangGraph streaming and server-sent events).
3. Validate router output against the list of agents.
4. Add Jest tests for the router, memory trimming and the login flow.
5. Add Dockerfiles for every service and deploy.
6. Build the PDF agent with retrieval over uploaded documents.
