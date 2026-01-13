import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { plaidClient } from '@/lib/plaid/client';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { public_token, metadata } = await request.json();

    // Exchange public token for access token
    const exchangeResponse = await plaidClient.itemPublicTokenExchange({
      public_token,
    });

    const accessToken = exchangeResponse.data.access_token;
    const itemId = exchangeResponse.data.item_id;

    // Store the Plaid item in database
    const { data: plaidItem, error: itemError } = await supabase
      .from('plaid_items')
      .insert({
        user_id: user.id,
        plaid_item_id: itemId,
        plaid_access_token: accessToken,
        institution_id: metadata.institution?.institution_id,
        institution_name: metadata.institution?.name,
        status: 'active',
      })
      .select()
      .single();

    if (itemError) {
      console.error('Error storing plaid item:', itemError);
      return NextResponse.json(
        { error: 'Failed to store bank connection' },
        { status: 500 }
      );
    }

    // Get accounts
    const accountsResponse = await plaidClient.accountsGet({
      access_token: accessToken,
    });

    // Store accounts
    const accounts = accountsResponse.data.accounts.map((account) => ({
      plaid_item_id: plaidItem.id,
      plaid_account_id: account.account_id,
      name: account.name,
      official_name: account.official_name,
      type: account.type,
      subtype: account.subtype,
      mask: account.mask,
      current_balance: account.balances.current,
      available_balance: account.balances.available,
      credit_limit: account.balances.limit,
      iso_currency_code: account.balances.iso_currency_code || 'USD',
    }));

    const { error: accountsError } = await supabase
      .from('bank_accounts')
      .insert(accounts);

    if (accountsError) {
      console.error('Error storing accounts:', accountsError);
    }

    return NextResponse.json({
      success: true,
      institution_name: metadata.institution?.name,
      accounts_count: accounts.length,
    });
  } catch (error) {
    console.error('Error exchanging token:', error);
    return NextResponse.json(
      { error: 'Failed to connect bank account' },
      { status: 500 }
    );
  }
}
