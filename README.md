# Multi-Agent AI System

An AI-powered workspace built with the MERN stack and LangGraph. It uses an intelligent agent router to direct user requests to specialized AI agents for conversations, web search, code generation, PDF creation, and PowerPoint generation.

The application combines a React interface, Node.js microservices, MongoDB, Redis, and LLM integrations to provide an extensible multi-agent architecture.

## Features

- **AI Agent Routing:** LangGraph-based routing that selects the appropriate agent based on user requests.
- **AI Chat:** Conversational AI with contextual responses.
- **Web Search:** Real-time web search integration using Tavily.
- **Code Generation:** Dedicated coding agent for generating code based on user requirements.
- **PDF Generation:** Generate structured PDF documents using PDFKit.
- **PowerPoint Generation:** Create professional presentations using PptxGenJS.
- **Google Authentication:** Firebase Authentication with Google sign-in.
- **Session Management:** Redis-based session management.
- **Conversation History:** Store and retrieve conversations and messages using MongoDB.
- **Microservices Architecture:** Separate services for authentication, conversations, AI agents, and API routing.
- **Document Downloads:** Download generated PDF and PowerPoint files.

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
                         +-----------------+-----------------+
                         |        |        |       |          |
                       Chat     Search   Coding    PDF        PPT
                         |        |        |       |          |
                       Groq    Tavily     LLM   PDFKit    PptxGenJS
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

The application uses LangGraph to manage agent execution.

1. The user submits a message through the React interface.
2. The API Gateway handles the incoming request.
3. The request is forwarded to the Agent Service.
4. The LangGraph router determines which agent should process the request.
5. The selected agent executes the task using the appropriate LLM or external tool.
6. The response is returned to the frontend.
7. Conversations and messages are stored in MongoDB.

## Specialized AI Agents

| Agent | Description |
|---|---|
| Chat Agent | Handles general conversations and contextual responses. |
| Search Agent | Performs web searches using Tavily. |
| Coding Agent | Generates code based on user requirements. |
| PDF Agent | Creates structured PDF documents using PDFKit. |
| PPT Agent | Generates PowerPoint presentations using PptxGenJS. |
| Image / Vision Agent | Image-related processing and generation capabilities (in development). |

## Document Generation

### PDF Generator

Uses PDFKit to create structured PDF documents.

Features:
- Title and subtitle formatting.
- Organized sections and headings.
- Bullet-point content.
- Consistent typography and spacing.
- Automatic page handling.
- Page numbering and footer information.

### PowerPoint Generator

Uses PptxGenJS to generate presentation files.

Features:
- Professional presentation cover slide.
- Structured content slides.
- Headings and bullet points.
- Consistent colors and typography.
- Closing slide.
- Downloadable PowerPoint output.

## Authentication and Data Management

- Firebase Authentication handles Google sign-in.
- Firebase Admin verifies authentication tokens.
- Redis manages user sessions.
- MongoDB stores user information, conversations, and messages.
- The API Gateway acts as the central entry point for frontend requests.

## Development Status

| Component | Status |
|---|---|
| React Frontend | Implemented |
| API Gateway | Implemented |
| Firebase Google Authentication | Implemented |
| Redis Session Management | Implemented |
| MongoDB Conversation History | Implemented |
| LangGraph Agent Routing | Implemented |
| Chat Agent | Implemented |
| Search Agent | Implemented |
| Coding Agent | Implemented |
| PDF Generation | Implemented |
| PowerPoint Generation | Implemented |
| Image / Vision Agent | Implemented |
| Streaming Responses | In Development |
| Automated Testing | In Development |
| Full Docker Deployment | In Development |

## Future Improvements

- Complete Image / Vision Agent integration.
- Implement streaming AI responses.
- Improve agent routing and structured output validation.
- Expand document-based RAG capabilities.
- Improve conversation memory and Redis caching.
- Add automated backend and frontend testing.
- Improve cloud deployment and monitoring.
- Optimize performance across microservices.

## Author

**Nitesh Kumar**
---

If you find this project useful, consider giving it a star on GitHub!