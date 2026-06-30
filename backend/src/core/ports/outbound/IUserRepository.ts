import { BankUser } from '../../domain/entities/BankUser';

export interface IUserRepository {
  findByEmail(email: string): Promise<BankUser | null>;
  findById(id: string): Promise<BankUser | null>;
  save(user: BankUser): Promise<BankUser>;
  update(user: BankUser): Promise<BankUser>;
}
