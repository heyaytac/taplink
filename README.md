# FinanceAI - Smart Personal Finance Manager

A personal finance manager web app built with Next.js that uses AI (Google Gemini) to analyze your spending behavior, extract transactions from receipts, and provide personalized financial tips and forecasts.

## Features

- **Dashboard**: Overview of your financial health with income, expenses, balance, and savings rate
- **Transactions**: Add, edit, and delete income and expense transactions
- **Image Upload**: Upload receipts, bank statements, or screenshots to automatically extract transactions using AI
- **AI Analysis**: Get AI-powered insights into your spending behavior, strengths, concerns, and personalized tips
- **Forecasts**: View AI-generated financial forecasts for the next 1, 3, and 6 months
- **Charts**: Visual representation of income vs expenses trends, spending by category, and monthly savings

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **AI**: Google Gemini 2.0 Flash
- **Storage**: Browser Local Storage

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Google Gemini API Key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd taplink
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file and add your Gemini API key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Get your API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes for AI features
│   │   ├── analyze/       # Financial analysis endpoint
│   │   ├── extract/       # Image extraction endpoint
│   │   ├── forecast/      # Forecast generation endpoint
│   │   └── tips/          # Tips generation endpoint
│   ├── analysis/          # AI Analysis page
│   ├── forecasts/         # Forecasts page
│   ├── transactions/      # Transactions page
│   ├── upload/            # Image upload page
│   └── page.tsx           # Dashboard (home) page
├── components/            # React components
│   ├── analysis/          # Analysis-related components
│   ├── dashboard/         # Dashboard components (stats, charts)
│   ├── transactions/      # Transaction form and list
│   ├── ui/               # Reusable UI components
│   └── upload/           # Image upload component
├── context/              # React Context for state management
├── lib/                  # Utility functions
│   ├── gemini.ts         # Gemini AI integration
│   ├── storage.ts        # Local storage utilities
│   └── utils.ts          # Helper functions
└── types/                # TypeScript type definitions
```

## AI Features

### Transaction Extraction
Upload an image of a receipt, bank statement, or financial document. The AI will:
- Identify all transactions in the image
- Extract amount, date, description, and category
- Provide confidence scores for each extraction

### Spending Analysis
The AI analyzes your transaction history to provide:
- Overall spending behavior summary
- Financial strengths and areas for improvement
- Personalized tips based on your patterns
- Category-specific insights

### Financial Forecasts
Based on your transaction patterns, the AI predicts:
- Expected income, expenses, and savings for upcoming months
- Recommendations for improving your financial health

## License

MIT
