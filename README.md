# FinnAI - Smart Finance for Students

FinnAI is an ambient AI-powered financial advisor designed for students and early graduates. Unlike traditional finance apps with chat interfaces, FinnAI works in the background to analyze your spending, optimize credit card rewards, and help you grow your savings automatically.

## Features

- **Credit Card Optimization**: Know exactly which card to use for every purchase to maximize points and cashback
- **Smart Budgeting**: Automatic spending categorization and budget tracking with proactive alerts
- **High-Yield Savings**: Find the best HYSA rates and get suggestions on when to move your money
- **Ambient AI Insights**: Get personalized recommendations without asking - FinnAI learns and adapts to you
- **Proactive Alerts**: Get notified about budget limits, unusual spending, and savings opportunities
- **Bank-Level Security**: Data encrypted with read-only access through Plaid

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes, Supabase (PostgreSQL + Auth)
- **AI**: LangChain with OpenAI/Anthropic
- **Banking**: Plaid API for secure bank connections
- **State Management**: Zustand
- **Deployment**: Vercel-ready with PWA support

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- Supabase account
- Plaid account (sandbox for development)
- OpenAI or Anthropic API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/agenticfinance.git
cd agenticfinance
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Plaid
PLAID_CLIENT_ID=your_plaid_client_id
PLAID_SECRET=your_plaid_secret
PLAID_ENV=sandbox

# AI (choose one or both)
OPENAI_API_KEY=your_openai_key
ANTHROPIC_API_KEY=your_anthropic_key
```

4. Set up the database:
   - Go to your Supabase project
   - Navigate to SQL Editor
   - Run the SQL from `supabase/schema.sql`

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Dashboard pages
│   └── onboarding/        # Onboarding flow
├── components/            # React components
│   ├── features/          # Feature-specific components
│   ├── layout/            # Layout components
│   └── ui/                # shadcn/ui components
├── data/                  # Static data (cards, HYSA providers)
├── hooks/                 # Custom React hooks
├── lib/                   # Utility libraries
│   ├── ai/                # LangChain AI agent
│   ├── plaid/             # Plaid client
│   └── supabase/          # Supabase clients
├── store/                 # Zustand state management
└── types/                 # TypeScript type definitions
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

Make sure to update:
- `PLAID_ENV` from `sandbox` to `development` or `production`
- `NEXT_PUBLIC_APP_URL` to your production URL
- Enable Plaid production access

## MVP Roadmap

- [x] User authentication (email/password)
- [x] Onboarding flow
- [x] Plaid integration
- [x] Transaction sync and categorization
- [x] Budgeting dashboard
- [x] Credit card optimization
- [x] HYSA recommendations
- [x] LangChain AI insights
- [x] Notification system
- [x] PWA support

### Future Features

- [ ] Browser extension for real-time card recommendations
- [ ] Location-based suggestions
- [ ] Actual money movement execution (with human approval)
- [ ] Native iOS/Android apps
- [ ] FinnAI credit card partnership

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - feel free to use this for your own projects.

## Support

For questions or support, please open an issue on GitHub.
