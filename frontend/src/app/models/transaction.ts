export interface Transaction {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  amount: { amount: number; currency: string };
  type: 'TRANSFER' | 'DEPOSIT' | 'WITHDRAWAL';
  description: string;
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  createdAt: string;
}
