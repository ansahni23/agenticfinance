import { ChatOpenAI } from '@langchain/openai';
import { ChatAnthropic } from '@langchain/anthropic';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import type { Transaction, Budget, BankAccount, InsightType } from '@/types';

// Initialize the AI model - prefer Anthropic if available, fall back to OpenAI
function getModel() {
  if (process.env.ANTHROPIC_API_KEY) {
    return new ChatAnthropic({
      model: 'claude-3-haiku-20240307',
      anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    });
  } else if (process.env.OPENAI_API_KEY) {
    return new ChatOpenAI({
      model: 'gpt-3.5-turbo',
      openAIApiKey: process.env.OPENAI_API_KEY,
    });
  }
  throw new Error('No AI API key configured');
}

interface AnalysisContext {
  transactions: Transaction[];
  budgets: Budget[];
  accounts: BankAccount[];
  userProfile: {
    financial_goals: string[];
    risk_tolerance: string;
    monthly_income: number | null;
  };
}

interface GeneratedInsight {
  type: InsightType;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  metadata: Record<string, unknown>;
}

export async function analyzeSpendingPatterns(
  context: AnalysisContext
): Promise<GeneratedInsight[]> {
  const model = getModel();

  const systemPrompt = `You are FinnAI, an ambient financial advisor for young professionals and students.
Analyze the user's financial data and generate actionable, personalized insights.

Your insights should be:
- Specific and actionable
- Friendly but professional
- Focused on helping them save money and optimize rewards
- Relevant to their goals and situation

Generate 2-5 insights based on the data provided. Each insight should have:
- type: One of "budget_alert", "card_optimization", "savings_opportunity", "spending_trend", "unusual_activity", "goal_progress"
- title: A short, catchy title (max 50 chars)
- description: A helpful explanation with specific numbers when possible (max 200 chars)
- priority: "high", "medium", or "low"
- metadata: Any relevant data points

Respond ONLY with valid JSON in this format:
{"insights": [{"type": "...", "title": "...", "description": "...", "priority": "...", "metadata": {...}}]}`;

  // Prepare summary data for the AI
  const last30Days = new Date();
  last30Days.setDate(last30Days.getDate() - 30);

  const recentTransactions = context.transactions.filter(
    (t) => new Date(t.date) >= last30Days
  );

  const spendingByCategory: Record<string, number> = {};
  recentTransactions.forEach((t) => {
    if (t.amount > 0) {
      spendingByCategory[t.category] = (spendingByCategory[t.category] || 0) + t.amount;
    }
  });

  const totalSpent = Object.values(spendingByCategory).reduce((a, b) => a + b, 0);

  const checkingBalance = context.accounts
    .filter((a) => a.subtype === 'checking')
    .reduce((sum, a) => sum + (a.current_balance || 0), 0);

  const savingsBalance = context.accounts
    .filter((a) => a.subtype === 'savings')
    .reduce((sum, a) => sum + (a.current_balance || 0), 0);

  const userData = {
    spending_last_30_days: spendingByCategory,
    total_spent: totalSpent,
    checking_balance: checkingBalance,
    savings_balance: savingsBalance,
    budgets: context.budgets.map((b) => ({
      category: b.category,
      budget_amount: b.amount,
      spent: spendingByCategory[b.category] || 0,
    })),
    financial_goals: context.userProfile.financial_goals,
    monthly_income: context.userProfile.monthly_income,
    top_merchants: getMostFrequentMerchants(recentTransactions),
  };

  const userMessage = `Analyze this financial data and generate insights:
${JSON.stringify(userData, null, 2)}`;

  try {
    const response = await model.invoke([
      new SystemMessage(systemPrompt),
      new HumanMessage(userMessage),
    ]);

    const content = typeof response.content === 'string'
      ? response.content
      : JSON.stringify(response.content);

    // Parse the JSON response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error('No JSON found in response');
      return getDefaultInsights(spendingByCategory, context.budgets);
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return parsed.insights || [];
  } catch (error) {
    console.error('Error generating insights:', error);
    // Return some default insights based on data
    return getDefaultInsights(spendingByCategory, context.budgets);
  }
}

function getMostFrequentMerchants(transactions: Transaction[]): string[] {
  const merchantCounts: Record<string, number> = {};
  transactions.forEach((t) => {
    const merchant = t.merchant_name || t.name;
    merchantCounts[merchant] = (merchantCounts[merchant] || 0) + 1;
  });

  return Object.entries(merchantCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name]) => name);
}

function getDefaultInsights(
  spendingByCategory: Record<string, number>,
  budgets: Budget[]
): GeneratedInsight[] {
  const insights: GeneratedInsight[] = [];

  // Check for budget overages
  budgets.forEach((budget) => {
    const spent = spendingByCategory[budget.category] || 0;
    if (spent > budget.amount) {
      insights.push({
        type: 'budget_alert',
        title: `Over budget on ${budget.category.replace('_', ' ')}`,
        description: `You've spent $${spent.toFixed(2)} of your $${budget.amount} budget for ${budget.category.replace('_', ' ')}. Consider reducing spending in this category.`,
        priority: 'high',
        metadata: { category: budget.category, spent, budget: budget.amount },
      });
    } else if (spent > budget.amount * 0.8) {
      insights.push({
        type: 'budget_alert',
        title: `Approaching budget limit`,
        description: `You've used ${((spent / budget.amount) * 100).toFixed(0)}% of your ${budget.category.replace('_', ' ')} budget.`,
        priority: 'medium',
        metadata: { category: budget.category, spent, budget: budget.amount },
      });
    }
  });

  // Add a savings suggestion if we don't have many insights
  if (insights.length < 2) {
    insights.push({
      type: 'savings_opportunity',
      title: 'Maximize your savings',
      description: 'Consider moving idle cash to a high-yield savings account earning 5%+ APY.',
      priority: 'medium',
      metadata: {},
    });
  }

  // Add a card optimization suggestion
  const topCategory = Object.entries(spendingByCategory).sort((a, b) => b[1] - a[1])[0];
  if (topCategory) {
    insights.push({
      type: 'card_optimization',
      title: 'Optimize your rewards',
      description: `You spent $${topCategory[1].toFixed(2)} on ${topCategory[0].replace('_', ' ')}. Make sure you're using a card with bonus rewards for this category.`,
      priority: 'low',
      metadata: { category: topCategory[0], amount: topCategory[1] },
    });
  }

  return insights;
}

export async function generateCardRecommendation(
  category: string,
  amount: number
): Promise<string> {
  const model = getModel();

  const prompt = `As FinnAI, recommend the best credit card to use for a ${category} purchase of $${amount.toFixed(2)}.
Consider popular cards like Chase Sapphire Preferred, Amex Gold, Capital One Savor, and Discover it.
Keep your response to 1-2 sentences.`;

  try {
    const response = await model.invoke([new HumanMessage(prompt)]);
    return typeof response.content === 'string' ? response.content : JSON.stringify(response.content);
  } catch (error) {
    console.error('Error generating recommendation:', error);
    return 'Check your card rewards to maximize points on this purchase.';
  }
}
