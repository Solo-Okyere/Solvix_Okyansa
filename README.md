# AI Chatbot

A full-featured AI chatbot with React frontend and Node.js backend.

## Features

- **Three AI Modes**: Coding Assistant, Study Tutor, Creative Writing
- **Real-time Streaming**: OpenAI responses via SSE
- **Authentication**: Email/password with Supabase Auth
- **Persistent Storage**: Chat history stored in Supabase
- **Dark Mode**: Theme switching support
- **Code Highlighting**: Markdown with syntax highlighting

## Setup

### Prerequisites
- Node.js 18+
- Supabase account
- OpenAI API key

### Environment Variables

**Server (.env):**
```
OPENAI_API_KEY=your-openai-key
PORT=3001
```

**Client (.env.local):**
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Database Setup

Run `supabase-schema.sql` in your Supabase SQL editor to create tables with Row-Level Security.

### Installation

```bash
npm install
npm run dev
```

## Project Structure

```
chatbot/
├── client/          # React + Vite frontend
├── server/          # Node.js + Express backend
└── supabase-schema.sql
```