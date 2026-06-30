import { Pool } from 'pg';
import { AuthService } from '../../core/services/AuthService';
import { AccountService } from '../../core/services/AccountService';
import { TransactionService } from '../../core/services/TransactionService';
import { UserRepositoryPostgres } from '../outbound/persistence/UserRepositoryPostgres';
import { AccountRepositoryPostgres } from '../outbound/persistence/AccountRepositoryPostgres';
import { TransactionRepositoryPostgres } from '../outbound/persistence/TransactionRepositoryPostgres';
import { IAuthService } from '../../core/ports/inbound/IAuthService';
import { IAccountService } from '../../core/ports/inbound/IAccountService';
import { ITransactionService } from '../../core/ports/inbound/ITransactionService';
import { IUserRepository } from '../../core/ports/outbound/IUserRepository';
import { IAccountRepository } from '../../core/ports/outbound/IAccountRepository';
import { ITransactionRepository } from '../../core/ports/outbound/ITransactionRepository';

export interface Container {
  authService: IAuthService;
  accountService: IAccountService;
  transactionService: ITransactionService;
  userRepository: IUserRepository;
  accountRepository: IAccountRepository;
  transactionRepository: ITransactionRepository;
}

export function createContainer(pool: Pool): Container {
  const userRepository: IUserRepository = new UserRepositoryPostgres(pool);
  const accountRepository: IAccountRepository = new AccountRepositoryPostgres(pool);
  const transactionRepository: ITransactionRepository = new TransactionRepositoryPostgres(pool);

  const authService: IAuthService = new AuthService(userRepository);
  const accountService: IAccountService = new AccountService(accountRepository);
  const transactionService: ITransactionService = new TransactionService(transactionRepository, accountRepository);

  return {
    authService,
    accountService,
    transactionService,
    userRepository,
    accountRepository,
    transactionRepository
  };
}
