import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { analyzeSpendingPatterns } from '@/lib/ai/agent';

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user data for analysis
    const [
      { data: profile },
      { data: transactions },
      { data: budgets },
      { data: plaidItems },
    ] = await Promise.all([
      supabase.from('user_profiles').select('*').eq('user_id', user.id).single(),
      supabase.from('transactions').select('*').eq('user_id', user.id).order('date', { ascending: false }).limit(200),
      supabase.from('budgets').select('*').eq('user_id', user.id),
      supabase.from('plaid_items').select('id').eq('user_id', user.id),
    ]);

    // Fetch accounts
    let accounts: Array<{
      id: string;
      current_balance: number | null;
      subtype: string | null;
      type: string;
    }> = [];
    if (plaidItems && plaidItems.length > 0) {
      const { data: accountsData } = await supabase
        .from('bank_accounts')
        .select('*')
        .in('plaid_item_id', plaidItems.map((p) => p.id));
      accounts = accountsData || [];
    }

    // Generate insights using AI
    const insights = await analyzeSpendingPatterns({
      transactions: transactions || [],
      budgets: budgets || [],
      accounts: accounts || [],
      userProfile: {
        financial_goals: profile?.financial_goals || [],
        risk_tolerance: profile?.risk_tolerance || 'moderate',
        monthly_income: profile?.monthly_income || null,
      },
    });

    // Store insights in database
    if (insights.length > 0) {
      const insightsToInsert = insights.map((insight) => ({
        user_id: user.id,
        type: insight.type,
        title: insight.title,
        description: insight.description,
        priority: insight.priority,
        metadata: insight.metadata,
        is_read: false,
        is_dismissed: false,
      }));

      const { error: insertError } = await supabase
        .from('ai_insights')
        .insert(insightsToInsert);

      if (insertError) {
        console.error('Error inserting insights:', insertError);
      }
    }

    return NextResponse.json({
      success: true,
      insights_generated: insights.length,
    });
  } catch (error) {
    console.error('Error generating insights:', error);
    return NextResponse.json(
      { error: 'Failed to generate insights' },
      { status: 500 }
    );
  }
}
