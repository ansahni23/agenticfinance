import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { plaidClient } from '@/lib/plaid/client';
import type { TransactionCategory } from '@/types';

// Map Plaid categories to our categories
function mapCategory(plaidCategories: string[] | null): TransactionCategory {
  if (!plaidCategories || plaidCategories.length === 0) return 'other';

  const primary = plaidCategories[0]?.toLowerCase() || '';
  const secondary = plaidCategories[1]?.toLowerCase() || '';

  if (primary.includes('food') || primary.includes('restaurant')) return 'food_and_drink';
  if (primary.includes('travel') || primary.includes('airline') || primary.includes('hotel')) return 'travel';
  if (primary.includes('shop') || secondary.includes('shop')) return 'shopping';
  if (primary.includes('entertainment') || primary.includes('recreation')) return 'entertainment';
  if (secondary.includes('grocer') || primary.includes('supermarket')) return 'groceries';
  if (primary.includes('gas') || secondary.includes('gas')) return 'gas';
  if (primary.includes('utility') || primary.includes('utilities')) return 'utilities';
  if (primary.includes('health') || primary.includes('medical')) return 'healthcare';
  if (primary.includes('personal') || secondary.includes('personal care')) return 'personal_care';
  if (primary.includes('education')) return 'education';
  if (primary.includes('subscription') || secondary.includes('subscription')) return 'subscriptions';
  if (primary.includes('transfer') || primary.includes('payment')) return 'transfer';
  if (primary.includes('income') || primary.includes('payroll')) return 'income';

  return 'other';
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { plaid_item_id } = await request.json();

    // Get the plaid item
    const { data: plaidItem, error: itemError } = await supabase
      .from('plaid_items')
      .select('*')
      .eq('id', plaid_item_id)
      .eq('user_id', user.id)
      .single();

    if (itemError || !plaidItem) {
      return NextResponse.json({ error: 'Plaid item not found' }, { status: 404 });
    }

    // Get accounts for this item
    const { data: accounts } = await supabase
      .from('bank_accounts')
      .select('id, plaid_account_id')
      .eq('plaid_item_id', plaid_item_id);

    const accountMap = new Map(
      accounts?.map((a) => [a.plaid_account_id, a.id]) || []
    );

    // Sync transactions (last 30 days)
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    const endDate = new Date();

    const transactionsResponse = await plaidClient.transactionsGet({
      access_token: plaidItem.plaid_access_token,
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
    });

    const transactions = transactionsResponse.data.transactions
      .filter((t) => accountMap.has(t.account_id))
      .map((t) => ({
        user_id: user.id,
        bank_account_id: accountMap.get(t.account_id),
        plaid_transaction_id: t.transaction_id,
        amount: t.amount,
        date: t.date,
        name: t.name,
        merchant_name: t.merchant_name,
        category: mapCategory(t.category),
        subcategory: t.category?.[1] || null,
        pending: t.pending,
        iso_currency_code: t.iso_currency_code || 'USD',
      }));

    // Upsert transactions
    if (transactions.length > 0) {
      const { error: txError } = await supabase
        .from('transactions')
        .upsert(transactions, {
          onConflict: 'plaid_transaction_id',
          ignoreDuplicates: true,
        });

      if (txError) {
        console.error('Error storing transactions:', txError);
      }
    }

    return NextResponse.json({
      success: true,
      transactions_count: transactions.length,
    });
  } catch (error) {
    console.error('Error syncing transactions:', error);
    return NextResponse.json(
      { error: 'Failed to sync transactions' },
      { status: 500 }
    );
  }
}
