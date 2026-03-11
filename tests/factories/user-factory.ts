import { env } from '../bdd/config/env';

export function loginPayLoadFactory() {
  return {
    email: env.LOGIN_EMAIL,
    password: env.LOGIN_PASSWORD,
  };
}
