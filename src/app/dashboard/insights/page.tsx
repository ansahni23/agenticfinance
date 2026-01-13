'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  TrendingUp,
  CreditCard,
  PiggyBank,
  AlertTriangle,
  CheckCircle,
  X,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import type { AIInsight, InsightType } from '@/types';

export default function InsightsPage() {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const supabase = createClient();
  const { toast } = useToast();

  const fetchInsights = async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase
        .from('ai_insights')
        .select('*')
        .eq('is_dismissed', false)
        .order('created_at', { ascending: false });

      setInsights(data || []);
    } catch (error) {
      console.error('Error fetching insights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const dismissInsight = async (id: string) => {
    try {
      await supabase
        .from('ai_insights')
        .update({ is_dismissed: true })
        .eq('id', id);

      setInsights((prev) => prev.filter((i) => i.id !== id));

      toast({
        title: 'Insight dismissed',
        description: 'This insight has been dismissed',
      });
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to dismiss insight',
        variant: 'destructive',
      });
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await supabase
        .from('ai_insights')
        .update({ is_read: true })
        .eq('id', id);

      setInsights((prev) =>
        prev.map((i) => (i.id === id ? { ...i, is_read: true } : i))
      );
    } catch (error) {
      console.error('Error marking insight as read:', error);
    }
  };

  const generateInsights = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai/generate-insights', {
        method: 'POST',
      });

      if (response.ok) {
        toast({
          title: 'Insights generated',
          description: 'New insights have been created based on your data',
        });
        fetchInsights();
      } else {
        throw new Error('Failed to generate insights');
      }
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to generate insights. Make sure you have connected accounts.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const getInsightIcon = (type: InsightType) => {
    switch (type) {
      case 'card_optimization':
        return <CreditCard className="h-5 w-5" />;
      case 'savings_opportunity':
        return <PiggyBank className="h-5 w-5" />;
      case 'budget_alert':
        return <AlertTriangle className="h-5 w-5" />;
      case 'spending_trend':
        return <TrendingUp className="h-5 w-5" />;
      case 'goal_progress':
        return <CheckCircle className="h-5 w-5" />;
      default:
        return <Sparkles className="h-5 w-5" />;
    }
  };

  const getInsightColor = (type: InsightType) => {
    switch (type) {
      case 'card_optimization':
        return 'text-blue-400 bg-blue-500/10';
      case 'savings_opportunity':
        return 'text-emerald-400 bg-emerald-500/10';
      case 'budget_alert':
        return 'text-orange-400 bg-orange-500/10';
      case 'spending_trend':
        return 'text-purple-400 bg-purple-500/10';
      case 'goal_progress':
        return 'text-cyan-400 bg-cyan-500/10';
      default:
        return 'text-slate-400 bg-slate-500/10';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'low':
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  const unreadCount = insights.filter((i) => !i.is_read).length;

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
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-emerald-400" />
            AI Insights
          </h1>
          <p className="text-slate-400">
            Personalized recommendations from FinnAI
            {unreadCount > 0 && (
              <span className="ml-2 text-emerald-400">({unreadCount} new)</span>
            )}
          </p>
        </div>
        <Button
          onClick={generateInsights}
          disabled={isGenerating}
          className="bg-gradient-to-r from-emerald-500 to-cyan-500"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Insights
            </>
          )}
        </Button>
      </div>

      {/* Insights List */}
      {insights.length === 0 ? (
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium text-white mb-2">No insights yet</h3>
            <p className="text-slate-400 text-center mb-6 max-w-md">
              Connect your bank accounts and let FinnAI analyze your spending to generate personalized insights.
            </p>
            <Button
              onClick={generateInsights}
              disabled={isGenerating}
              className="bg-gradient-to-r from-emerald-500 to-cyan-500"
            >
              Generate Insights
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {insights.map((insight) => (
            <Card
              key={insight.id}
              className={`bg-slate-900 border-slate-800 transition-all ${
                !insight.is_read ? 'ring-1 ring-emerald-500/50' : ''
              }`}
              onClick={() => !insight.is_read && markAsRead(insight.id)}
            >
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getInsightColor(
                      insight.type
                    )}`}
                  >
                    {getInsightIcon(insight.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-white">{insight.title}</h3>
                      <Badge className={getPriorityColor(insight.priority)}>
                        {insight.priority}
                      </Badge>
                      {!insight.is_read && (
                        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                          New
                        </Badge>
                      )}
                    </div>
                    <p className="text-slate-400 text-sm">{insight.description}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {new Date(insight.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-slate-400 hover:text-red-400"
                    onClick={(e) => {
                      e.stopPropagation();
                      dismissInsight(insight.id);
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* How It Works */}
      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">How FinnAI Works</CardTitle>
          <CardDescription>
            Our ambient AI continuously analyzes your finances in the background
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center mb-3">
                <TrendingUp className="h-5 w-5 text-emerald-400" />
              </div>
              <h4 className="font-medium text-white mb-2">Spending Analysis</h4>
              <p className="text-sm text-slate-400">
                We analyze your transaction patterns to identify trends, unusual spending, and optimization opportunities.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
              <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center mb-3">
                <CreditCard className="h-5 w-5 text-blue-400" />
              </div>
              <h4 className="font-medium text-white mb-2">Card Optimization</h4>
              <p className="text-sm text-slate-400">
                Based on your spending categories, we recommend which credit cards to use to maximize your rewards.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
              <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center mb-3">
                <PiggyBank className="h-5 w-5 text-purple-400" />
              </div>
              <h4 className="font-medium text-white mb-2">Savings Opportunities</h4>
              <p className="text-sm text-slate-400">
                We identify when you have excess cash that could be moved to high-yield savings accounts.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
