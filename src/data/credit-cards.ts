import type { CreditCard } from '@/types';

// Curated database of popular credit cards for MVP
export const creditCards: Omit<CreditCard, 'id'>[] = [
  {
    name: 'Chase Sapphire Preferred',
    issuer: 'Chase',
    annual_fee: 95,
    rewards_type: 'points',
    base_reward_rate: 1,
    bonus_categories: [
      { category: 'travel', reward_rate: 5, limit_amount: null, limit_period: null },
      { category: 'food_and_drink', reward_rate: 3, limit_amount: null, limit_period: null },
      { category: 'groceries', reward_rate: 3, limit_amount: null, limit_period: null },
      { category: 'subscriptions', reward_rate: 3, limit_amount: null, limit_period: null },
    ],
    sign_up_bonus: {
      amount: 60000,
      type: 'points',
      spend_requirement: 4000,
      time_period_months: 3,
    },
    image_url: '/cards/chase-sapphire-preferred.png',
    apply_url: null,
  },
  {
    name: 'Chase Sapphire Reserve',
    issuer: 'Chase',
    annual_fee: 550,
    rewards_type: 'points',
    base_reward_rate: 1,
    bonus_categories: [
      { category: 'travel', reward_rate: 10, limit_amount: null, limit_period: null },
      { category: 'food_and_drink', reward_rate: 3, limit_amount: null, limit_period: null },
    ],
    sign_up_bonus: {
      amount: 60000,
      type: 'points',
      spend_requirement: 4000,
      time_period_months: 3,
    },
    image_url: '/cards/chase-sapphire-reserve.png',
    apply_url: null,
  },
  {
    name: 'Chase Freedom Unlimited',
    issuer: 'Chase',
    annual_fee: 0,
    rewards_type: 'cashback',
    base_reward_rate: 1.5,
    bonus_categories: [
      { category: 'travel', reward_rate: 5, limit_amount: null, limit_period: null },
      { category: 'food_and_drink', reward_rate: 3, limit_amount: null, limit_period: null },
      { category: 'groceries', reward_rate: 3, limit_amount: null, limit_period: null },
    ],
    sign_up_bonus: {
      amount: 200,
      type: 'cashback',
      spend_requirement: 500,
      time_period_months: 3,
    },
    image_url: '/cards/chase-freedom-unlimited.png',
    apply_url: null,
  },
  {
    name: 'Chase Freedom Flex',
    issuer: 'Chase',
    annual_fee: 0,
    rewards_type: 'cashback',
    base_reward_rate: 1,
    bonus_categories: [
      { category: 'travel', reward_rate: 5, limit_amount: null, limit_period: null },
      { category: 'food_and_drink', reward_rate: 3, limit_amount: null, limit_period: null },
      { category: 'groceries', reward_rate: 3, limit_amount: null, limit_period: null },
    ],
    sign_up_bonus: {
      amount: 200,
      type: 'cashback',
      spend_requirement: 500,
      time_period_months: 3,
    },
    image_url: '/cards/chase-freedom-flex.png',
    apply_url: null,
  },
  {
    name: 'American Express Gold Card',
    issuer: 'American Express',
    annual_fee: 250,
    rewards_type: 'points',
    base_reward_rate: 1,
    bonus_categories: [
      { category: 'food_and_drink', reward_rate: 4, limit_amount: null, limit_period: null },
      { category: 'groceries', reward_rate: 4, limit_amount: 25000, limit_period: 'yearly' },
      { category: 'travel', reward_rate: 3, limit_amount: null, limit_period: null },
    ],
    sign_up_bonus: {
      amount: 60000,
      type: 'points',
      spend_requirement: 6000,
      time_period_months: 6,
    },
    image_url: '/cards/amex-gold.png',
    apply_url: null,
  },
  {
    name: 'American Express Platinum',
    issuer: 'American Express',
    annual_fee: 695,
    rewards_type: 'points',
    base_reward_rate: 1,
    bonus_categories: [
      { category: 'travel', reward_rate: 5, limit_amount: null, limit_period: null },
    ],
    sign_up_bonus: {
      amount: 80000,
      type: 'points',
      spend_requirement: 8000,
      time_period_months: 6,
    },
    image_url: '/cards/amex-platinum.png',
    apply_url: null,
  },
  {
    name: 'Capital One Venture X',
    issuer: 'Capital One',
    annual_fee: 395,
    rewards_type: 'miles',
    base_reward_rate: 2,
    bonus_categories: [
      { category: 'travel', reward_rate: 10, limit_amount: null, limit_period: null },
    ],
    sign_up_bonus: {
      amount: 75000,
      type: 'miles',
      spend_requirement: 4000,
      time_period_months: 3,
    },
    image_url: '/cards/capital-one-venture-x.png',
    apply_url: null,
  },
  {
    name: 'Capital One SavorOne',
    issuer: 'Capital One',
    annual_fee: 0,
    rewards_type: 'cashback',
    base_reward_rate: 1,
    bonus_categories: [
      { category: 'food_and_drink', reward_rate: 3, limit_amount: null, limit_period: null },
      { category: 'entertainment', reward_rate: 3, limit_amount: null, limit_period: null },
      { category: 'groceries', reward_rate: 3, limit_amount: null, limit_period: null },
      { category: 'subscriptions', reward_rate: 3, limit_amount: null, limit_period: null },
    ],
    sign_up_bonus: {
      amount: 200,
      type: 'cashback',
      spend_requirement: 500,
      time_period_months: 3,
    },
    image_url: '/cards/capital-one-savorone.png',
    apply_url: null,
  },
  {
    name: 'Discover it Cash Back',
    issuer: 'Discover',
    annual_fee: 0,
    rewards_type: 'cashback',
    base_reward_rate: 1,
    bonus_categories: [], // Rotating categories
    sign_up_bonus: null, // Cashback Match
    image_url: '/cards/discover-it.png',
    apply_url: null,
  },
  {
    name: 'Citi Double Cash',
    issuer: 'Citi',
    annual_fee: 0,
    rewards_type: 'cashback',
    base_reward_rate: 2,
    bonus_categories: [],
    sign_up_bonus: {
      amount: 200,
      type: 'cashback',
      spend_requirement: 1500,
      time_period_months: 6,
    },
    image_url: '/cards/citi-double-cash.png',
    apply_url: null,
  },
  {
    name: 'Blue Cash Preferred',
    issuer: 'American Express',
    annual_fee: 0,
    rewards_type: 'cashback',
    base_reward_rate: 1,
    bonus_categories: [
      { category: 'groceries', reward_rate: 6, limit_amount: 6000, limit_period: 'yearly' },
      { category: 'subscriptions', reward_rate: 6, limit_amount: null, limit_period: null },
      { category: 'gas', reward_rate: 3, limit_amount: null, limit_period: null },
      { category: 'travel', reward_rate: 3, limit_amount: null, limit_period: null },
    ],
    sign_up_bonus: {
      amount: 350,
      type: 'cashback',
      spend_requirement: 3000,
      time_period_months: 6,
    },
    image_url: '/cards/amex-blue-cash-preferred.png',
    apply_url: null,
  },
  {
    name: 'Bilt Mastercard',
    issuer: 'Bilt',
    annual_fee: 0,
    rewards_type: 'points',
    base_reward_rate: 1,
    bonus_categories: [
      { category: 'food_and_drink', reward_rate: 3, limit_amount: null, limit_period: null },
      { category: 'travel', reward_rate: 2, limit_amount: null, limit_period: null },
    ],
    sign_up_bonus: null,
    image_url: '/cards/bilt-mastercard.png',
    apply_url: null,
  },
];

// Helper function to find best card for a category
export function getBestCardForCategory(
  category: string,
  userCards: string[]
): { card: Omit<CreditCard, 'id'>; rewardRate: number } | null {
  const availableCards = creditCards.filter((c) =>
    userCards.some((uc) => uc.toLowerCase() === c.name.toLowerCase())
  );

  let bestCard: Omit<CreditCard, 'id'> | null = null;
  let bestRate = 0;

  for (const card of availableCards) {
    const bonusCategory = card.bonus_categories.find(
      (bc) => bc.category === category
    );
    const rate = bonusCategory?.reward_rate || card.base_reward_rate;

    if (rate > bestRate) {
      bestRate = rate;
      bestCard = card;
    }
  }

  if (!bestCard) return null;

  return { card: bestCard, rewardRate: bestRate };
}
