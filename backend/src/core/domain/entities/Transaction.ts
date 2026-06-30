import { Money } from '../value-objects/Money';
import { TransactionType } from '../value-objects/TransactionType';

export type TransactionStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

export interface Transaction {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  amount: Money;
  type: TransactionType;
  description: string;
  status: TransactionStatus;
  createdAt: Date;
}
