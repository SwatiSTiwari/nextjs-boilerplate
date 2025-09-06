import { SignJWT, jwtVerify } from 'jose';
import { User } from '@/types';
import { db } from './database';

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key'
);

export const auth = {
  async signUp(email: string, password: string, name?: string) {
    // Check if user already exists
    const existingUser = db.users.findByEmail(email);
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Create new user
    const user = db.users.create({ email, name });
    db.passwords.set(email, password);

    // Generate JWT token
    const token = await new SignJWT({ userId: user.id, email: user.email })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('24h')
      .sign(secret);

    return { user, token };
  },

  async signIn(email: string, password: string) {
    // Verify credentials
    const user = db.users.findByEmail(email);
    if (!user || !db.passwords.verify(email, password)) {
      throw new Error('Invalid credentials');
    }

    // Generate JWT token
    const token = await new SignJWT({ userId: user.id, email: user.email })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('24h')
      .sign(secret);

    return { user, token };
  },

  async verifyToken(token: string) {
    try {
      const { payload } = await jwtVerify(token, secret);
      return payload as { userId: string; email: string };
    } catch {
      return null;
    }
  },

  async getCurrentUser(token: string): Promise<User | null> {
    const payload = await this.verifyToken(token);
    if (!payload) return null;

    return db.users.findById(payload.userId) || null;
  }
};