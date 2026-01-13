import type { HYSAProvider } from '@/types';

// Curated database of high-yield savings account providers
export const hysaProviders: Omit<HYSAProvider, 'id'>[] = [
  {
    name: 'Wealthfront Cash Account',
    apy: 5.0,
    minimum_balance: 0,
    fdic_insured: true,
    features: [
      'No fees',
      'No minimum balance',
      'Up to $8M FDIC insurance through partner banks',
      'Automatic saving features',
      'Direct deposit available',
    ],
    url: 'https://www.wealthfront.com/cash',
    logo_url: '/logos/wealthfront.png',
    updated_at: new Date().toISOString(),
  },
  {
    name: 'Marcus by Goldman Sachs',
    apy: 4.5,
    minimum_balance: 0,
    fdic_insured: true,
    features: [
      'No fees',
      'No minimum balance',
      'Easy online account management',
      'FDIC insured up to $250,000',
      'Free transfers',
    ],
    url: 'https://www.marcus.com/us/en/savings/high-yield-savings',
    logo_url: '/logos/marcus.png',
    updated_at: new Date().toISOString(),
  },
  {
    name: 'Ally Bank Online Savings',
    apy: 4.25,
    minimum_balance: 0,
    fdic_insured: true,
    features: [
      'No monthly maintenance fees',
      'No minimum balance',
      'Buckets feature for goal tracking',
      '24/7 customer support',
      'FDIC insured',
    ],
    url: 'https://www.ally.com/bank/online-savings-account/',
    logo_url: '/logos/ally.png',
    updated_at: new Date().toISOString(),
  },
  {
    name: 'Betterment Cash Reserve',
    apy: 5.0,
    minimum_balance: 0,
    fdic_insured: true,
    features: [
      'No fees',
      'Up to $2M FDIC insurance',
      'Seamless investing integration',
      'Two-way sweep feature',
      'Joint account available',
    ],
    url: 'https://www.betterment.com/cash-reserve',
    logo_url: '/logos/betterment.png',
    updated_at: new Date().toISOString(),
  },
  {
    name: 'SoFi Checking and Savings',
    apy: 4.5,
    minimum_balance: 0,
    fdic_insured: true,
    features: [
      'No account fees',
      'Get paid up to 2 days early',
      'Up to $2M FDIC insurance',
      'Fee-free overdraft coverage',
      'Cash back at local stores',
    ],
    url: 'https://www.sofi.com/banking/',
    logo_url: '/logos/sofi.png',
    updated_at: new Date().toISOString(),
  },
  {
    name: 'Discover Online Savings',
    apy: 4.25,
    minimum_balance: 0,
    fdic_insured: true,
    features: [
      'No fees',
      'No minimum balance',
      'FDIC insured',
      '24/7 customer service',
      'Free ATM access with debit card',
    ],
    url: 'https://www.discover.com/online-banking/savings-account/',
    logo_url: '/logos/discover.png',
    updated_at: new Date().toISOString(),
  },
  {
    name: 'Capital One 360 Performance Savings',
    apy: 4.25,
    minimum_balance: 0,
    fdic_insured: true,
    features: [
      'No fees or minimums',
      'Mobile check deposit',
      'Automatic savings plans',
      'FDIC insured',
      'Goal tracking',
    ],
    url: 'https://www.capitalone.com/bank/savings-accounts/online-performance-savings-account/',
    logo_url: '/logos/capital-one.png',
    updated_at: new Date().toISOString(),
  },
  {
    name: 'American Express High Yield Savings',
    apy: 4.25,
    minimum_balance: 0,
    fdic_insured: true,
    features: [
      'No fees',
      'No minimum balance',
      'FDIC insured',
      'Easy linking to Amex cards',
      'Automatic savings',
    ],
    url: 'https://www.americanexpress.com/en-us/banking/online-savings-account/',
    logo_url: '/logos/amex.png',
    updated_at: new Date().toISOString(),
  },
];

// Get sorted providers by APY
export function getTopProviders(limit?: number): Omit<HYSAProvider, 'id'>[] {
  const sorted = [...hysaProviders].sort((a, b) => b.apy - a.apy);
  return limit ? sorted.slice(0, limit) : sorted;
}

// Calculate potential earnings
export function calculatePotentialEarnings(
  principal: number,
  apy: number,
  months: number = 12
): number {
  const monthlyRate = apy / 100 / 12;
  const futureValue = principal * Math.pow(1 + monthlyRate, months);
  return futureValue - principal;
}
