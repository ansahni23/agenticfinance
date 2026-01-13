'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PlaidLinkButton } from '@/components/features/PlaidLink';
import { createClient } from '@/lib/supabase/client';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  CreditCard,
  PiggyBank,
  ArrowRight,
  Plus,
  RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import type { BankAccount, Transaction, AIInsight, SpendingSummary } from '@/types';

export default function DashboardPage() {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const supabase = createClient();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch accounts
      const { data: plaidItems } = await supabase
        .from('plaid_items')
        .select('id');

      if (plaidItems && plaidItems.length > 0) {
        const { data: accountsData } = await supabase
          .from('bank_accounts')
          .select('*')
          .in('plaid_item_id', plaidItems.map((p) => p.id));

        setAccounts(accountsData || []);
      }

      // Fetch recent transactions
      const { data: txData } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false })
        .limit(10);

      setTransactions(txData || []);

      // Fetch unread insights
      const { data: insightsData } = await supabase
        .from('ai_insights')
        .select('*')
        .eq('is_dismissed', false)
        .order('created_at', { ascending: false })
        .limit(5);

      setInsights(insightsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const syncAllAccounts = async () => {
    setIsSyncing(true);
    try {
      const { data: plaidItems } = await supabase
        .from('plaid_items')
        .select('id');

      if (plaidItems) {
        for (const item of plaidItems) {
          await fetch('/api/plaid/sync-transactions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ plaid_item_id: item.id }),
          });
        }
      }

      await fetchData();
    } finally {
      setIsSyncing(false);
    }
  };

  // Calculate totals
  const totalBalance = accounts.reduce((sum, acc) => {
    if (acc.type === 'depository') {
      return sum + (acc.current_balance || 0);
    }
    return sum;
  }, 0);

  const totalCredit = accounts.reduce((sum, acc) => {
    if (acc.type === 'credit') {
      return sum + (acc.current_balance || 0);
    }
    return sum;
  }, 0);

  const creditLimit = accounts.reduce((sum, acc) => {
    if (acc.type === 'credit' && acc.credit_limit) {
      return sum + acc.credit_limit;
    }
    return sum;
  }, 0);

  // Calculate spending by category (this month)
  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthlySpending = transactions
    .filter((t) => t.date.startsWith(thisMonth) && t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      food_and_drink: 'bg-orange-500',
      travel: 'bg-blue-500',
      shopping: 'bg-pink-500',
      entertainment: 'bg-purple-500',
      groceries: 'bg-green-500',
      gas: 'bg-yellow-500',
      utilities: 'bg-slate-500',
      other: 'bg-gray-500',
    };
    return colors[category] || 'bg-gray-500';
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'card_optimization':
        return <CreditCard className="h-4 w-4" />;
      case 'savings_opportunity':
        return <PiggyBank className="h-4 w-4" />;
      case 'spending_trend':
        return <TrendingUp className="h-4 w-4" />;
      default:
        return <TrendingUp className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400">Your financial overview at a glance</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={syncAllAccounts}
            disabled={isSyncing || accounts.length === 0}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
            Sync
          </Button>
          <PlaidLinkButton onSuccess={fetchData} className="bg-gradient-to-r from-emerald-500 to-cyan-500">
            <Plus className="h-4 w-4 mr-2" />
            Add Account
          </PlaidLinkButton>
        </div>
      </div>

      {/* Empty state */}
      {accounts.length === 0 && (
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <Wallet className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">Connect your first account</h3>
            <p className="text-slate-400 text-center mb-6 max-w-md">
              Link your bank accounts and credit cards to get personalized insights, budgeting help, and credit card optimization recommendations.
            </p>
            <PlaidLinkButton onSuccess={fetchData} className="bg-gradient-to-r from-emerald-500 to-cyan-500">
              Connect Bank Account
            </PlaidLinkButton>
          </CardContent>
        </Card>
      )}

      {accounts.length > 0 && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Total Balance</p>
                    <p className="text-2xl font-bold text-white">{formatCurrency(totalBalance)}</p>
                  </div>
                  <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                    <Wallet className="h-5 w-5 text-emerald-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Credit Used</p>
                    <p className="text-2xl font-bold text-white">{formatCurrency(totalCredit)}</p>
                    {creditLimit > 0 && (
                      <p className="text-xs text-slate-500">of {formatCurrency(creditLimit)}</p>
                    )}
                  </div>
                  <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                    <CreditCard className="h-5 w-5 text-blue-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">This Month</p>
                    <p className="text-2xl font-bold text-white">{formatCurrency(monthlySpending)}</p>
                  </div>
                  <div className="w-10 h-10 bg-orange-500/10 rounded-lg flex items-center justify-center">
                    <TrendingDown className="h-5 w-5 text-orange-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 border-slate-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400">Accounts</p>
                    <p className="text-2xl font-bold text-white">{accounts.length}</p>
                  </div>
                  <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-purple-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* AI Insights */}
            <Card className="bg-slate-900 border-slate-800 lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-white">AI Insights</CardTitle>
                  <CardDescription>Personalized recommendations from FinnAI</CardDescription>
                </div>
                <Link href="/dashboard/insights">
                  <Button variant="ghost" size="sm">
                    View all <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {insights.length === 0 ? (
                  <p className="text-slate-400 text-center py-8">
                    Keep using the app and we&apos;ll generate personalized insights for you!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {insights.map((insight) => (
                      <div
                        key={insight.id}
                        className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/50 border border-slate-700"
                      >
                        <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
                          {getInsightIcon(insight.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-white">{insight.title}</h4>
                            <Badge
                              variant={insight.priority === 'high' ? 'destructive' : 'secondary'}
                              className="text-xs"
                            >
                              {insight.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-slate-400">{insight.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Recent Transactions */}
            <Card className="bg-slate-900 border-slate-800">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-white">Recent Transactions</CardTitle>
                  <CardDescription>Your latest activity</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <p className="text-slate-400 text-center py-8">
                    No transactions yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {transactions.slice(0, 5).map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between py-2"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${getCategoryColor(tx.category)}`} />
                          <div>
                            <p className="text-sm font-medium text-white truncate max-w-[150px]">
                              {tx.merchant_name || tx.name}
                            </p>
                            <p className="text-xs text-slate-400">{tx.date}</p>
                          </div>
                        </div>
                        <span className={`text-sm font-medium ${tx.amount > 0 ? 'text-red-400' : 'text-green-400'}`}>
                          {tx.amount > 0 ? '-' : '+'}
                          {formatCurrency(Math.abs(tx.amount))}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Accounts Overview */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white">Connected Accounts</CardTitle>
              <CardDescription>Your linked bank accounts and credit cards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {accounts.map((account) => (
                  <div
                    key={account.id}
                    className="p-4 rounded-lg bg-slate-800/50 border border-slate-700"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-slate-400">{account.type}</span>
                      <span className="text-xs text-slate-500">••••{account.mask}</span>
                    </div>
                    <p className="font-medium text-white mb-1">{account.name}</p>
                    <p className="text-lg font-bold text-white">
                      {formatCurrency(account.current_balance || 0)}
                    </p>
                    {account.type === 'credit' && account.credit_limit && (
                      <div className="mt-2">
                        <Progress
                          value={((account.current_balance || 0) / account.credit_limit) * 100}
                          className="h-1"
                        />
                        <p className="text-xs text-slate-400 mt-1">
                          {((account.current_balance || 0) / account.credit_limit * 100).toFixed(0)}% utilized
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
