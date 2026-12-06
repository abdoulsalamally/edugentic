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
4. The application sends conversation context to the configured AI model through OpenRouter.
5. Amazon Polly generates spoken output.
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
```

### Environment Variables

Create a local `.env.local` file in the project root. Do not commit this file.

The current code references these variables:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_CONVEX_URL` | Convex deployment URL |
| `ASSEMBLY_AI_API_KEY` | AssemblyAI server-side API key |
| `NEXT_PUBLIC_GOOGLE_API_OPEN_ROUTER` | OpenRouter API key (currently referenced in client-side code) |
| `NEXT_PUBLIC_AWS_ACCESS_KEY_ID` | AWS access key (currently referenced in client-side code) |
| `NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY` | AWS secret key (currently referenced in client-side code) |
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` | PayPal client ID |

Stack Auth also requires its project configuration and credentials. Refer to the Stack Auth setup for the installed integration.

> **Security note:** The current implementation references the OpenRouter API key and AWS credentials through `NEXT_PUBLIC_*` variables in `services/GlobalServices.jsx`. Next.js exposes `NEXT_PUBLIC_*` values to browser bundles. Move these credentials to server-only environment variables and call the services through protected server-side routes before using real credentials in a deployment. The AssemblyAI route also currently logs the API key to the server console; remove that log.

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
  api/getToken/           Server route for AssemblyAI temporary tokens
  auth/                   Authentication pages
components/               Reusable UI components
convex/                   Convex schema and data functions
lib/                      Shared utilities
services/                 AI, speech and application service integrations
```

## Configuration and Deployment Notes

- Configure Convex and Stack Auth for your own development environment.
- Supply valid credentials for AssemblyAI, OpenRouter, AWS Polly and PayPal as needed.
- Keep private credentials on the server. Never prefix a secret with `NEXT_PUBLIC_`.
- The presence of a payment SDK dependency does not by itself mean a complete payment workflow is configured.

## Contributing

Contributions, bug reports and suggestions are welcome. For substantial changes, open an issue first to discuss the proposed change.

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE).
