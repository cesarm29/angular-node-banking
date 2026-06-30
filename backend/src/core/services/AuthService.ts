import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import { IAuthService, AuthPayload } from '../ports/inbound/IAuthService';
import { IUserRepository } from '../ports/outbound/IUserRepository';
import { BankUser } from '../domain/entities/BankUser';
import { DomainException } from '../domain/exceptions/DomainException';

export class AuthService implements IAuthService {
  private readonly jwtSecret: string;

  constructor(private readonly userRepository: IUserRepository) {
    this.jwtSecret = process.env.JWT_SECRET || 'banking-secret-key-change-in-production';
  }

  async register(name: string, email: string, password: string): Promise<AuthPayload> {
    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new DomainException('Email already registered', 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user: BankUser = {
      id: uuid(),
      name,
      email,
      passwordHash,
      createdAt: new Date()
    };

    await this.userRepository.save(user);
    return this.generateAuthPayload(user);
  }

  async login(email: string, password: string): Promise<AuthPayload> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new DomainException('Invalid credentials', 'INVALID_CREDENTIALS');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new DomainException('Invalid credentials', 'INVALID_CREDENTIALS');
    }

    return this.generateAuthPayload(user);
  }

  async validateToken(token: string): Promise<Omit<BankUser, 'passwordHash'>> {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as { userId: string };
      const user = await this.userRepository.findById(decoded.userId);
      if (!user) {
        throw new DomainException('User not found', 'USER_NOT_FOUND');
      }
      const { passwordHash, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      if (error instanceof DomainException) throw error;
      throw new DomainException('Invalid or expired token', 'INVALID_TOKEN');
    }
  }

  private generateAuthPayload(user: BankUser): AuthPayload {
    const { passwordHash, ...userWithoutPassword } = user;
    const token = jwt.sign({ userId: user.id }, this.jwtSecret, { expiresIn: '24h' });
    return { user: userWithoutPassword, token };
  }
}
