# Edugentic

Edugentic is an AI-powered voice coaching application for learning, interview practice, preparation, and guided sessions through conversational voice interactions.

## Features

- **Topic-based lectures** — explore a subject with an AI voice assistant.
- **Mock interviews** — practise answering interview questions.
- **Q&A preparation** — prepare through interactive question-and-answer sessions.
- **Language learning** — practise language skills through conversation.
- **Meditation** — guided meditation sessions.
- **Speech-to-text** — real-time speech transcription using AssemblyAI.
- **AI responses** — conversational responses through OpenRouter.
- **Text-to-speech** — spoken responses using Amazon Polly.
- **Session history, summaries and feedback** — revisit saved sessions and generated session reviews.
- **Authentication and persistence** — Stack Auth and Convex support user accounts and application data.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js 15, React 19 |
| Styling and UI | Tailwind CSS 4, Radix UI, Lucide React |
| Authentication | Stack Auth |
| Backend and data | Convex |
| AI model access | OpenRouter |
| Speech recognition | AssemblyAI |
| Speech synthesis | Amazon Polly |
| Payments integration | PayPal React SDK |

## How It Works

1. A user signs in and opens the dashboard.
2. The user selects a coaching mode, enters a topic or session details, and starts a conversation.
3. Audio is captured in the browser and transcribed through AssemblyAI.
4. The application sends conversation context to the configured AI model through an authenticated server-side API route.
5. Amazon Polly generates spoken output through an authenticated server-side API route.
6. Session conversations and related records are stored with Convex and can be revisited from the dashboard.

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- A Convex project
- Credentials for the external services you intend to enable

### Installation

```bash
git clone https://github.com/abdoulsalamally/edugentic.git
cd edugentic
npm install
cp .env.example .env.local
```

Fill in the values in `.env.local`. Do not commit this file.

### Environment Variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_CONVEX_URL` | Convex deployment URL |
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` | PayPal client ID |
| `NEXT_PUBLIC_STACK_PROJECT_ID` | Stack Auth project ID |
| `NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY` | Stack Auth publishable client key |
| `STACK_SECRET_SERVER_KEY` | Stack Auth server key |
| `ASSEMBLY_AI_API_KEY` | AssemblyAI server-side API key |
| `OPENROUTER_API_KEY` | OpenRouter server-side API key |
| `AWS_REGION` | AWS region for Polly (defaults to `us-east-2`) |
| `AWS_ACCESS_KEY_ID` | Optional AWS access key for local development |
| `AWS_SECRET_ACCESS_KEY` | Optional AWS secret key for local development |

For deployed environments, prefer an AWS IAM role over long-lived access keys when the hosting platform supports it. Never expose server credentials through `NEXT_PUBLIC_*` variables.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the application |
| `npm run start` | Start the production server |
| `npm run lint` | Run the configured lint command |

## Project Structure

```text
app/
  (main)/                 Dashboard, discussion rooms, history and summaries
  api/
    ai/chat/              Authenticated AI conversation endpoint
    ai/summary/           Authenticated session summary endpoint
    getToken/             Authenticated AssemblyAI token endpoint
    tts/                  Authenticated Amazon Polly endpoint
  auth/                   Authentication pages
components/               Reusable UI components
convex/                   Convex schema and data functions
lib/server/               Server-only AI integration
lib/                      Shared utilities
services/                 Client service wrappers and coaching options
```

## Security Notes

- OpenRouter and AWS credentials are used only by server-side code.
- AI, summary, speech synthesis and AssemblyAI token routes require an authenticated Stack Auth user.
- Keep `.env.local` and all real credential files out of version control.
- Rotate credentials if they were previously committed, exposed in browser bundles, or otherwise disclosed.

## Contributing

Contributions, bug reports and suggestions are welcome. For substantial changes, open an issue first to discuss the proposed change.

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE).
