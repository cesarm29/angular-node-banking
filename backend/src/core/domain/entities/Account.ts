import { AccountType } from '../value-objects/AccountType';
import { Currency } from '../value-objects/Currency';
import { Money } from '../value-objects/Money';
import { AccountStatus } from '../value-objects/AccountStatus';

export interface Account {
  id: string;
  userId: string;
  accountNumber: string;
  type: AccountType;
  currency: Currency;
  balance: Money;
  status: AccountStatus;
  createdAt: Date;
}
