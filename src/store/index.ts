import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  User,
  UserProfile,
  BankAccount,
  Transaction,
  UserCreditCard,
  AIInsight,
  Budget,
  Notification,
} from '@/types';

interface AppState {
  // User state
  user: User | null;
  profile: UserProfile | null;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;

  // Bank accounts state
  bankAccounts: BankAccount[];
  setBankAccounts: (accounts: BankAccount[]) => void;
  addBankAccount: (account: BankAccount) => void;

  // Transactions state
  transactions: Transaction[];
  setTransactions: (transactions: Transaction[]) => void;
  addTransactions: (transactions: Transaction[]) => void;

  // Credit cards state
  userCreditCards: UserCreditCard[];
  setUserCreditCards: (cards: UserCreditCard[]) => void;

  // AI Insights state
  insights: AIInsight[];
  setInsights: (insights: AIInsight[]) => void;
  addInsight: (insight: AIInsight) => void;
  dismissInsight: (id: string) => void;
  markInsightRead: (id: string) => void;

  // Budgets state
  budgets: Budget[];
  setBudgets: (budgets: Budget[]) => void;

  // Notifications state
  notifications: Notification[];
  setNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;
  unreadNotificationCount: () => number;

  // UI state
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  isSidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;

  // Reset state
  reset: () => void;
}

const initialState = {
  user: null,
  profile: null,
  bankAccounts: [],
  transactions: [],
  userCreditCards: [],
  insights: [],
  budgets: [],
  notifications: [],
  isLoading: false,
  isSidebarOpen: true,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialState,

      // User actions
      setUser: (user) => set({ user }),
      setProfile: (profile) => set({ profile }),

      // Bank accounts actions
      setBankAccounts: (bankAccounts) => set({ bankAccounts }),
      addBankAccount: (account) =>
        set((state) => ({
          bankAccounts: [...state.bankAccounts, account],
        })),

      // Transactions actions
      setTransactions: (transactions) => set({ transactions }),
      addTransactions: (newTransactions) =>
        set((state) => ({
          transactions: [...state.transactions, ...newTransactions],
        })),

      // Credit cards actions
      setUserCreditCards: (userCreditCards) => set({ userCreditCards }),

      // AI Insights actions
      setInsights: (insights) => set({ insights }),
      addInsight: (insight) =>
        set((state) => ({
          insights: [insight, ...state.insights],
        })),
      dismissInsight: (id) =>
        set((state) => ({
          insights: state.insights.map((i) =>
            i.id === id ? { ...i, is_dismissed: true } : i
          ),
        })),
      markInsightRead: (id) =>
        set((state) => ({
          insights: state.insights.map((i) =>
            i.id === id ? { ...i, is_read: true } : i
          ),
        })),

      // Budgets actions
      setBudgets: (budgets) => set({ budgets }),

      // Notifications actions
      setNotifications: (notifications) => set({ notifications }),
      addNotification: (notification) =>
        set((state) => ({
          notifications: [notification, ...state.notifications],
        })),
      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, is_read: true } : n
          ),
        })),
      unreadNotificationCount: () =>
        get().notifications.filter((n) => !n.is_read).length,

      // UI actions
      setIsLoading: (isLoading) => set({ isLoading }),
      setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen }),

      // Reset
      reset: () => set(initialState),
    }),
    {
      name: 'finnai-storage',
      partialize: (state) => ({
        isSidebarOpen: state.isSidebarOpen,
      }),
    }
  )
);
