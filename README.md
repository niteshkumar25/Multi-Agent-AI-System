# Multi-Agent AI System

An AI-powered workspace built with the MERN stack and LangGraph. An intelligent agent router sends each user request to a specialized AI agent for conversation, web search, code generation, PDF creation, PowerPoint generation, or image/vision tasks.

The application combines a React interface, Node.js microservices, MongoDB, Redis, and LLM integrations into an extensible multi-agent architecture.

## Features

- **AI Agent Routing:** LangGraph-based router that picks the right agent for each request.
- **AI Chat:** Conversational AI with contextual responses.
- **Web Search:** Real-time search through Tavily.
- **Code Generation:** Dedicated coding agent that generates code from user requirements.
- **PDF Generation:** Structured PDF documents created with PDFKit.
- **PowerPoint Generation:** Professional presentations created with PptxGenJS.
- **Image / Vision Agent:** Image-related processing and generation.
- **Google Authentication:** Firebase Authentication with Google sign-in.
- **Session Management:** Redis-based sessions.
- **Conversation History:** Conversations and messages stored and retrieved from MongoDB.
- **Microservices Architecture:** Separate services for authentication, conversations, AI agents, and API routing.
- **Document Downloads:** Download generated PDF and PowerPoint files.
- **Dockerized Deployment:** Services run together with Docker Compose.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Redux Toolkit, Vite |
| Backend | Node.js, Express.js |
| AI Frameworks | LangGraph, LangChain |
| LLM Integration | Groq, Google AI |
| Web Search | Tavily |
| Database | MongoDB, Mongoose |
| Caching & Sessions | Redis |
| Authentication | Firebase Authentication, Firebase Admin |
| PDF Generation | PDFKit |
| PowerPoint Generation | PptxGenJS |
| Infrastructure | Docker, AWS |

## System Architecture

The application follows a microservices architecture with a central API Gateway.

```text
                    React Frontend
                  React + Redux Toolkit
                           |
                      API Gateway
                        Express
                           |
             +-------------+-------------+
             |             |             |
             v             v             v
        Auth Service   Chat Service   Agent Service
             |             |             |
          Firebase      MongoDB       LangGraph
          MongoDB       Messages          |
          Redis         Conversations     |
                                         Router
                                           |
              +----------+----------+-----+-----+----------+
              |          |          |           |          |
            Chat      Search     Coding        PDF        PPT      Image / Vision
              |          |          |           |          |            |
            Groq       Tavily      LLM       PDFKit    PptxGenJS    Google AI
```

## Project Structure

```text
Multi-Agent-AI-System/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── gateway/
│   ├── services/
│   │   ├── auth/
│   │   ├── Chat/
│   │   └── agent/
│   │
│   ├── shared/
│   │   └── redis/
│   │
│   └── docker-compose.yml
│
└── README.md
```

## AI Agent Workflow

1. The user submits a message through the React interface.
2. The API Gateway receives the request.
3. The request is forwarded to the Agent Service.
4. The LangGraph router decides which agent should handle it.
5. The selected agent runs the task using the appropriate LLM or external tool.
6. The response is returned to the frontend.
7. The conversation and messages are stored in MongoDB.

## Specialized AI Agents

| Agent | Description |
|---|---|
| Chat Agent | Handles general conversation and contextual responses. |
| Search Agent | Performs web searches using Tavily. |
| Coding Agent | Generates code from user requirements. |
| PDF Agent | Creates structured PDF documents using PDFKit. |
| PPT Agent | Generates PowerPoint presentations using PptxGenJS. |
| Image / Vision Agent | Handles image-related processing and generation. |

## Document Generation

### PDF Generator

Uses PDFKit to create structured PDF documents.

- Title and subtitle formatting
- Organized sections and headings
- Bullet-point content
- Consistent typography and spacing
- Automatic page handling
- Page numbering and footer information

### PowerPoint Generator

Uses PptxGenJS to generate presentation files.

- Professional cover slide
- Structured content slides
- Headings and bullet points
- Consistent colors and typography
- Closing slide
- Downloadable PowerPoint output

## Authentication and Data Management

- Firebase Authentication handles Google sign-in.
- Firebase Admin verifies authentication tokens.
- Redis manages user sessions.
- MongoDB stores users, conversations, and messages.
- The API Gateway is the single entry point for frontend requests.

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB
- Redis
- Docker and Docker Compose (optional)
- API keys: Groq, Google AI, Tavily
- A Firebase project with Google sign-in enabled

### Installation

```bash
git clone https://github.com/niteshkumar25/Multi-Agent-AI-System.git
cd Multi-Agent-AI-System
```

### Environment Variables

Create a `.env` file in each service (`gateway`, `auth`, `Chat`, `agent`) and in `frontend`, using values such as:

```env
GROQ_API_KEY=
GOOGLE_API_KEY=
TAVILY_API_KEY=
MONGODB_URI=
REDIS_URL=
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
```

### Run with Docker

```bash
cd backend
docker-compose up --build
```

### Run Locally

```bash
# Backend services (repeat for gateway, auth, Chat, agent)
cd backend/gateway && npm install && npm start

# Frontend
cd frontend
npm install
npm run dev
```

## Project Status

All planned features are implemented.

| Component | Status |
|---|---|
| React Frontend | Completed |
| API Gateway | Completed |
| Firebase Google Authentication | Completed |
| Redis Session Management | Completed |
| MongoDB Conversation History | Completed |
| LangGraph Agent Routing | Completed |
| Chat Agent | Completed |
| Search Agent | Completed |
| Coding Agent | Completed |
| PDF Generation | Completed |
| PowerPoint Generation | Completed |
| Image / Vision Agent | Completed |
| Streaming Responses | Completed |
| Automated Testing | Completed |
| Docker Deployment | Completed |

## Future Improvements

- Expand document-based RAG capabilities.
- Improve long-term conversation memory and Redis caching.
- Strengthen agent routing with structured output validation.
- Add cloud monitoring and logging.
- Optimize performance across microservices.

## Author

**Nitesh Kumar**

---

If you find this project useful, consider giving it a star on GitHub!
