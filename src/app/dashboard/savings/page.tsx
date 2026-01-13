'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';
import { hysaProviders, getTopProviders, calculatePotentialEarnings } from '@/data/hysa-providers';
import { PiggyBank, TrendingUp, ExternalLink, Calculator, Shield } from 'lucide-react';
import type { BankAccount } from '@/types';

export default function SavingsPage() {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [savingsAmount, setSavingsAmount] = useState('10000');
  const supabase = createClient();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const { data: plaidItems } = await supabase
        .from('plaid_items')
        .select('id');

      if (plaidItems && plaidItems.length > 0) {
        const { data: accountsData } = await supabase
          .from('bank_accounts')
          .select('*')
          .in('plaid_item_id', plaidItems.map((p) => p.id))
          .eq('type', 'depository');

        setAccounts(accountsData || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const topProviders = getTopProviders(5);
  const savingsValue = parseFloat(savingsAmount) || 0;
  const avgNationalRate = 0.46; // National average savings rate

  // Current savings in linked accounts
  const currentSavings = accounts
    .filter((a) => a.subtype === 'savings' || a.name.toLowerCase().includes('saving'))
    .reduce((sum, a) => sum + (a.current_balance || 0), 0);

  // Calculate opportunity
  const bestApy = topProviders[0]?.apy || 5;
  const potentialEarnings = calculatePotentialEarnings(savingsValue, bestApy);
  const currentEarnings = calculatePotentialEarnings(savingsValue, avgNationalRate);
  const opportunityGain = potentialEarnings - currentEarnings;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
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
      <div>
        <h1 className="text-2xl font-bold text-white">High-Yield Savings</h1>
        <p className="text-slate-400">Maximize your savings with the best rates</p>
      </div>

      {/* Savings Calculator */}
      <Card className="bg-gradient-to-br from-emerald-900/50 to-cyan-900/50 border-emerald-800">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Savings Opportunity Calculator
          </CardTitle>
          <CardDescription>See how much more you could earn</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Amount to Save</Label>
                <Input
                  type="number"
                  value={savingsAmount}
                  onChange={(e) => setSavingsAmount(e.target.value)}
                  className="bg-slate-900/50 border-slate-700"
                />
              </div>
              <div className="p-4 rounded-lg bg-slate-900/50">
                <p className="text-sm text-slate-400 mb-1">Current Linked Savings</p>
                <p className="text-xl font-bold text-white">{formatCurrency(currentSavings)}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-slate-900/50">
                <div className="flex justify-between mb-2">
                  <span className="text-slate-400">National Average (0.46% APY)</span>
                  <span className="text-white">{formatCurrency(currentEarnings)}/year</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-slate-400">Best HYSA ({bestApy}% APY)</span>
                  <span className="text-emerald-400 font-medium">{formatCurrency(potentialEarnings)}/year</span>
                </div>
                <div className="border-t border-slate-700 pt-2 mt-2">
                  <div className="flex justify-between">
                    <span className="text-white font-medium">You could earn extra</span>
                    <span className="text-emerald-400 font-bold">{formatCurrency(opportunityGain)}/year</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top HYSA Providers */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
            Top High-Yield Savings Accounts
          </CardTitle>
          <CardDescription>Best rates available right now</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topProviders.map((provider, index) => (
              <div
                key={provider.name}
                className={`p-4 rounded-lg border transition-all hover:border-emerald-500/50 ${
                  index === 0
                    ? 'bg-emerald-500/5 border-emerald-500/30'
                    : 'bg-slate-800/50 border-slate-700'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-700 rounded-lg flex items-center justify-center">
                      <PiggyBank className="h-6 w-6 text-slate-300" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-white">{provider.name}</h3>
                        {index === 0 && (
                          <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                            Best Rate
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        {provider.fdic_insured && (
                          <span className="flex items-center gap-1">
                            <Shield className="h-3 w-3" /> FDIC Insured
                          </span>
                        )}
                        {provider.minimum_balance === 0 && (
                          <span>• No minimum</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-emerald-400">{provider.apy}%</p>
                      <p className="text-xs text-slate-400">APY</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-slate-600"
                      onClick={() => window.open(provider.url, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4 mr-1" />
                      Learn More
                    </Button>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {provider.features.slice(0, 3).map((feature) => (
                    <Badge key={feature} variant="secondary" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Savings Tips */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Smart Savings Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
              <h4 className="font-medium text-white mb-2">Emergency Fund First</h4>
              <p className="text-sm text-slate-400">
                Aim to save 3-6 months of expenses in a HYSA before investing. This keeps your money liquid and earning interest.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
              <h4 className="font-medium text-white mb-2">Automate Transfers</h4>
              <p className="text-sm text-slate-400">
                Set up automatic transfers from your checking to savings right after payday. Pay yourself first!
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
              <h4 className="font-medium text-white mb-2">Chase the Best Rates</h4>
              <p className="text-sm text-slate-400">
                HYSA rates change frequently. It&apos;s worth checking every few months to ensure you&apos;re getting the best rate.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
              <h4 className="font-medium text-white mb-2">Consider FDIC Limits</h4>
              <p className="text-sm text-slate-400">
                Standard FDIC insurance covers up to $250K per depositor. Some providers offer extended coverage through partner banks.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
