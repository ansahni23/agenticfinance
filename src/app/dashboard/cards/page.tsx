'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { creditCards, getBestCardForCategory } from '@/data/credit-cards';
import { Plus, CreditCard, Star, Trash2 } from 'lucide-react';
import type { Transaction, TransactionCategory, CreditCard as CreditCardType } from '@/types';

const CATEGORIES: { value: TransactionCategory; label: string; emoji: string }[] = [
  { value: 'food_and_drink', label: 'Dining', emoji: '🍽️' },
  { value: 'travel', label: 'Travel', emoji: '✈️' },
  { value: 'shopping', label: 'Shopping', emoji: '🛍️' },
  { value: 'groceries', label: 'Groceries', emoji: '🥬' },
  { value: 'gas', label: 'Gas', emoji: '⛽' },
  { value: 'entertainment', label: 'Entertainment', emoji: '🎬' },
  { value: 'subscriptions', label: 'Subscriptions', emoji: '📱' },
];

export default function CardsPage() {
  const [userCards, setUserCards] = useState<Array<{ id: string; credit_card_id: string; nickname: string | null }>>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCardName, setSelectedCardName] = useState('');
  const supabase = createClient();
  const { toast } = useToast();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const { data: cardsData } = await supabase
        .from('user_credit_cards')
        .select('*');

      setUserCards(cardsData || []);

      // Get recent transactions
      const { data: txData } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false })
        .limit(100);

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

  const handleAddCard = async () => {
    if (!selectedCardName) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Check if card exists in our database, if not create it
      let { data: existingCard } = await supabase
        .from('credit_cards')
        .select('id')
        .eq('name', selectedCardName)
        .single();

      if (!existingCard) {
        const cardData = creditCards.find((c) => c.name === selectedCardName);
        if (!cardData) return;

        const { data: newCard } = await supabase
          .from('credit_cards')
          .insert({
            ...cardData,
            bonus_categories: JSON.stringify(cardData.bonus_categories),
            sign_up_bonus: cardData.sign_up_bonus ? JSON.stringify(cardData.sign_up_bonus) : null,
          })
          .select('id')
          .single();

        existingCard = newCard;
      }

      if (!existingCard) return;

      const { error } = await supabase
        .from('user_credit_cards')
        .insert({
          user_id: user.id,
          credit_card_id: existingCard.id,
        });

      if (error) throw error;

      toast({
        title: 'Card added',
        description: `${selectedCardName} has been added to your wallet`,
      });

      setIsDialogOpen(false);
      setSelectedCardName('');
      fetchData();
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to add card',
        variant: 'destructive',
      });
    }
  };

  const handleRemoveCard = async (cardId: string) => {
    try {
      const { error } = await supabase
        .from('user_credit_cards')
        .delete()
        .eq('id', cardId);

      if (error) throw error;

      toast({
        title: 'Card removed',
        description: 'Card has been removed from your wallet',
      });

      fetchData();
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to remove card',
        variant: 'destructive',
      });
    }
  };

  const getUserCardNames = () => {
    // For now, return all card names the user has added
    // In a real app, we'd join with credit_cards table
    return userCards.map((uc) => {
      const card = creditCards.find((c) => c.name === uc.nickname);
      return card?.name || '';
    }).filter(Boolean);
  };

  // Calculate spending by category
  const spendingByCategory = CATEGORIES.map((cat) => {
    const total = transactions
      .filter((t) => t.category === cat.value && t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
    return { ...cat, total };
  }).sort((a, b) => b.total - a.total);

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Credit Cards</h1>
          <p className="text-slate-400">Optimize your rewards based on spending</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-emerald-500 to-cyan-500">
              <Plus className="h-4 w-4 mr-2" />
              Add Card
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-900 border-slate-800">
            <DialogHeader>
              <DialogTitle className="text-white">Add Credit Card</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Select Your Card</Label>
                <Select value={selectedCardName} onValueChange={setSelectedCardName}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a card" />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    {creditCards.map((card) => (
                      <SelectItem key={card.name} value={card.name}>
                        <div className="flex items-center gap-2">
                          <span>{card.name}</span>
                          <span className="text-xs text-slate-400">({card.issuer})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedCardName && (
                <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                  {(() => {
                    const card = creditCards.find((c) => c.name === selectedCardName);
                    if (!card) return null;
                    return (
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Annual Fee</span>
                          <span className="text-white">${card.annual_fee}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Base Rewards</span>
                          <span className="text-white">{card.base_reward_rate}x</span>
                        </div>
                        {card.bonus_categories.length > 0 && (
                          <div>
                            <span className="text-slate-400 text-sm">Bonus Categories:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {card.bonus_categories.map((bc) => (
                                <Badge key={bc.category} variant="secondary" className="text-xs">
                                  {bc.category.replace('_', ' ')} {bc.reward_rate}x
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
              <Button
                onClick={handleAddCard}
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                disabled={!selectedCardName}
              >
                Add Card
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Card Optimization Guide */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-400" />
            Best Card by Category
          </CardTitle>
          <CardDescription>
            Based on your spending patterns, here are the optimal cards to use
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((cat) => {
              const bestCard = creditCards.find((c) =>
                c.bonus_categories.some((bc) => bc.category === cat.value)
              );
              const bonusRate = bestCard?.bonus_categories.find(
                (bc) => bc.category === cat.value
              )?.reward_rate || 1;

              return (
                <div
                  key={cat.value}
                  className="p-4 rounded-lg bg-slate-800/50 border border-slate-700"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl">{cat.emoji}</span>
                    <span className="font-medium text-white">{cat.label}</span>
                  </div>
                  {bestCard ? (
                    <>
                      <p className="text-sm text-emerald-400 font-medium">{bestCard.name}</p>
                      <p className="text-xs text-slate-400">{bonusRate}x rewards</p>
                    </>
                  ) : (
                    <p className="text-sm text-slate-400">No bonus card available</p>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Your Cards */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Your Cards</CardTitle>
          <CardDescription>Cards in your wallet</CardDescription>
        </CardHeader>
        <CardContent>
          {userCards.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="h-12 w-12 mx-auto mb-4 text-slate-600" />
              <p className="text-slate-400">No cards added yet</p>
              <p className="text-sm text-slate-500">Add your credit cards to get personalized recommendations</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userCards.map((uc) => (
                <div
                  key={uc.id}
                  className="p-4 rounded-lg bg-gradient-to-br from-slate-800 to-slate-700 border border-slate-600 relative group"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-400"
                    onClick={() => handleRemoveCard(uc.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <CreditCard className="h-8 w-8 mb-2 text-slate-400" />
                  <p className="font-medium text-white">{uc.nickname || 'Credit Card'}</p>
                  <p className="text-xs text-slate-400">Added to wallet</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Spending Analysis */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Your Spending by Category</CardTitle>
          <CardDescription>Where your money goes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {spendingByCategory.filter((s) => s.total > 0).map((cat) => (
              <div key={cat.value} className="flex items-center gap-4">
                <span className="text-xl w-8">{cat.emoji}</span>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-white">{cat.label}</span>
                    <span className="text-slate-400">{formatCurrency(cat.total)}</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full"
                      style={{
                        width: `${(cat.total / spendingByCategory[0]?.total) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
            {spendingByCategory.filter((s) => s.total > 0).length === 0 && (
              <p className="text-center text-slate-400 py-4">
                No spending data yet. Connect your accounts to see insights.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
