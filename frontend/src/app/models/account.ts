export interface Account {
  id: string;
  userId: string;
  accountNumber: string;
  type: 'SAVINGS' | 'CHECKING' | 'CREDIT';
  currency: 'USD' | 'EUR' | 'COP';
  balance: { amount: number; currency: string };
  status: 'ACTIVE' | 'FROZEN' | 'CLOSED';
  createdAt: string;
}
