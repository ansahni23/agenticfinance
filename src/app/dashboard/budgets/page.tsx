'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2 } from 'lucide-react';
import type { Budget, Transaction, TransactionCategory } from '@/types';

const CATEGORIES: { value: TransactionCategory; label: string }[] = [
  { value: 'food_and_drink', label: 'Food & Drink' },
  { value: 'travel', label: 'Travel' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'groceries', label: 'Groceries' },
  { value: 'gas', label: 'Gas' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'personal_care', label: 'Personal Care' },
  { value: 'education', label: 'Education' },
  { value: 'subscriptions', label: 'Subscriptions' },
  { value: 'other', label: 'Other' },
];

export default function BudgetsPage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState<TransactionCategory | ''>('');
  const [newAmount, setNewAmount] = useState('');
  const supabase = createClient();
  const { toast } = useToast();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const { data: budgetsData } = await supabase
        .from('budgets')
        .select('*')
        .order('category');

      setBudgets(budgetsData || []);

      // Get this month's transactions
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { data: txData } = await supabase
        .from('transactions')
        .select('*')
        .gte('date', startOfMonth.toISOString().split('T')[0]);

      setTransactions(txData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddBudget = async () => {
    if (!newCategory || !newAmount) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('budgets')
        .upsert({
          user_id: user.id,
          category: newCategory,
          amount: parseFloat(newAmount),
          period: 'monthly',
        }, {
          onConflict: 'user_id,category,period',
        });

      if (error) throw error;

      toast({
        title: 'Budget added',
        description: `Budget for ${newCategory.replace('_', ' ')} has been set`,
      });

      setIsDialogOpen(false);
      setNewCategory('');
      setNewAmount('');
      fetchData();
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to add budget',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteBudget = async (budgetId: string) => {
    try {
      const { error } = await supabase
        .from('budgets')
        .delete()
        .eq('id', budgetId);

      if (error) throw error;

      toast({
        title: 'Budget deleted',
        description: 'Budget has been removed',
      });

      fetchData();
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to delete budget',
        variant: 'destructive',
      });
    }
  };

  const getSpendingForCategory = (category: TransactionCategory) => {
    return transactions
      .filter((t) => t.category === category && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getCategoryLabel = (category: TransactionCategory) => {
    return CATEGORIES.find((c) => c.value === category)?.label || category;
  };

  const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + getSpendingForCategory(b.category as TransactionCategory), 0);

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
          <h1 className="text-2xl font-bold text-white">Budgets</h1>
          <p className="text-slate-400">Track your spending against your goals</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500">
              <Plus className="h-4 w-4 mr-2" />
              Add Budget
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-900 border-slate-800">
            <DialogHeader>
              <DialogTitle className="text-white">Add New Budget</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={newCategory} onValueChange={(v) => setNewCategory(v as TransactionCategory)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.filter(
                      (c) => !budgets.some((b) => b.category === c.value)
                    ).map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Monthly Budget</Label>
                <Input
                  type="number"
                  placeholder="$0.00"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                />
              </div>
              <Button
                onClick={handleAddBudget}
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                disabled={!newCategory || !newAmount}
              >
                Add Budget
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="pt-6">
            <p className="text-sm text-slate-400">Total Budget</p>
            <p className="text-2xl font-bold text-white">{formatCurrency(totalBudget)}</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="pt-6">
            <p className="text-sm text-slate-400">Total Spent</p>
            <p className="text-2xl font-bold text-white">{formatCurrency(totalSpent)}</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="pt-6">
            <p className="text-sm text-slate-400">Remaining</p>
            <p className={`text-2xl font-bold ${totalBudget - totalSpent >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {formatCurrency(totalBudget - totalSpent)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Budget List */}
      {budgets.length === 0 ? (
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <h3 className="text-lg font-medium text-white mb-2">No budgets yet</h3>
            <p className="text-slate-400 text-center mb-6">
              Create budgets to track your spending by category
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {budgets.map((budget) => {
            const spent = getSpendingForCategory(budget.category as TransactionCategory);
            const percentage = Math.min((spent / budget.amount) * 100, 100);
            const isOverBudget = spent > budget.amount;

            return (
              <Card key={budget.id} className="bg-slate-900 border-slate-800">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div>
                    <CardTitle className="text-white text-lg">
                      {getCategoryLabel(budget.category as TransactionCategory)}
                    </CardTitle>
                    <CardDescription>Monthly budget</CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteBudget(budget.id)}
                    className="text-slate-400 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between mb-2">
                    <span className={isOverBudget ? 'text-red-400' : 'text-white'}>
                      {formatCurrency(spent)}
                    </span>
                    <span className="text-slate-400">
                      of {formatCurrency(budget.amount)}
                    </span>
                  </div>
                  <Progress
                    value={percentage}
                    className={`h-2 ${isOverBudget ? '[&>div]:bg-red-500' : ''}`}
                  />
                  <p className={`text-sm mt-2 ${isOverBudget ? 'text-red-400' : 'text-slate-400'}`}>
                    {isOverBudget
                      ? `${formatCurrency(spent - budget.amount)} over budget`
                      : `${formatCurrency(budget.amount - spent)} remaining`}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
