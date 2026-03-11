import { env } from '../bdd/config/env';
import { UserPayload } from '../services/ajuste/user.service';

export function userFactory(): UserPayload {
  return {
    email: `user1${Date.now()}@example.com`,
    password: 'Password123!',
    role: 'admin',
  };
}