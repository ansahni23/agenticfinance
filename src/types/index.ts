// User types
export interface User {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  employment_status: 'student' | 'employed' | 'self_employed' | 'unemployed' | 'retired';
  monthly_income: number | null;
  financial_goals: FinancialGoal[];
  risk_tolerance: 'conservative' | 'moderate' | 'aggressive';
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export type FinancialGoal =
  | 'build_emergency_fund'
  | 'pay_off_debt'
  | 'maximize_rewards'
  | 'save_for_purchase'
  | 'invest_for_future'
  | 'track_spending';

// Plaid types
export interface PlaidItem {
  id: string;
  user_id: string;
  plaid_item_id: string;
  plaid_access_token: string;
  institution_id: string;
  institution_name: string;
  status: 'active' | 'needs_update' | 'error';
  created_at: string;
  updated_at: string;
}

export interface BankAccount {
  id: string;
  plaid_item_id: string;
  plaid_account_id: string;
  name: string;
  official_name: string | null;
  type: 'depository' | 'credit' | 'loan' | 'investment' | 'other';
  subtype: string | null;
  mask: string | null;
  current_balance: number | null;
  available_balance: number | null;
  credit_limit: number | null;
  iso_currency_code: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  bank_account_id: string;
  plaid_transaction_id: string;
  amount: number;
  date: string;
  name: string;
  merchant_name: string | null;
  category: TransactionCategory;
  subcategory: string | null;
  pending: boolean;
  iso_currency_code: string;
  created_at: string;
}

export type TransactionCategory =
  | 'food_and_drink'
  | 'travel'
  | 'shopping'
  | 'entertainment'
  | 'groceries'
  | 'gas'
  | 'utilities'
  | 'healthcare'
  | 'personal_care'
  | 'education'
  | 'subscriptions'
  | 'transfer'
  | 'income'
  | 'other';

// Credit Card types
export interface CreditCard {
  id: string;
  name: string;
  issuer: string;
  annual_fee: number;
  rewards_type: 'cashback' | 'points' | 'miles';
  base_reward_rate: number;
  bonus_categories: BonusCategory[];
  sign_up_bonus: SignUpBonus | null;
  image_url: string | null;
  apply_url: string | null;
}

export interface BonusCategory {
  category: TransactionCategory;
  reward_rate: number;
  limit_amount: number | null;
  limit_period: 'monthly' | 'quarterly' | 'yearly' | null;
}

export interface SignUpBonus {
  amount: number;
  type: 'cashback' | 'points' | 'miles';
  spend_requirement: number;
  time_period_months: number;
}

export interface UserCreditCard {
  id: string;
  user_id: string;
  credit_card_id: string;
  bank_account_id: string | null;
  nickname: string | null;
  is_primary: boolean;
  created_at: string;
}

// High Yield Savings Account types
export interface HYSAProvider {
  id: string;
  name: string;
  apy: number;
  minimum_balance: number;
  fdic_insured: boolean;
  features: string[];
  url: string;
  logo_url: string | null;
  updated_at: string;
}

// AI Insights types
export interface AIInsight {
  id: string;
  user_id: string;
  type: InsightType;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  action_url: string | null;
  is_read: boolean;
  is_dismissed: boolean;
  metadata: Record<string, unknown>;
  created_at: string;
}

export type InsightType =
  | 'budget_alert'
  | 'card_optimization'
  | 'savings_opportunity'
  | 'spending_trend'
  | 'unusual_activity'
  | 'goal_progress'
  | 'bill_reminder';

// Budget types
export interface Budget {
  id: string;
  user_id: string;
  category: TransactionCategory;
  amount: number;
  period: 'weekly' | 'monthly';
  created_at: string;
  updated_at: string;
}

export interface SpendingSummary {
  category: TransactionCategory;
  total: number;
  transaction_count: number;
  budget_amount: number | null;
  percentage_used: number | null;
}

// Notification types
export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'action';
  is_read: boolean;
  action_url: string | null;
  created_at: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
}
