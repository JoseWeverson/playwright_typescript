import { APIRequestContext } from '@playwright/test';
import { validatorSchema } from '../bdd/utils/schema-validator';
import userSchemas from '../schemas/userSchemas.json';

export interface LoginResponse {
  access_token: string;
  refresh_token?: string;
  token_type?: string;
  user?: any;
}

export class AuthService {
  constructor(private readonly request: APIRequestContext) { }

  // login antigo (query params)
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.request.post(
      `/auth/login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`,
      {
        headers: {
          Accept: 'application/json',
        },
      }
    );

    if (!response.ok()) {
      const errorBody = await response.text();
      throw new Error(`Login failed: ${response.status} - ${errorBody}`);
    }

    const data = await response.json();

    validatorSchema(data, userSchemas)

    return data;
  }

  // retorna apenas o token
  async getToken(email: string, password: string): Promise<string> {
    const result = await this.login(email, password);

    if (!result.access_token) {
      throw new Error('Access token não retornado pelo login');
    }

    return result.access_token;
  }

  // login_token OAuth2 (form-urlencoded)
  async loginToken(
    username: string,
    password: string,
    clientId: string = 'string',
    clientSecret: string = '********'
  ): Promise<LoginResponse> {
    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('username', username);
    params.append('password', password);
    params.append('scope', '');
    params.append('client_id', clientId);
    params.append('client_secret', clientSecret);

    const response = await this.request.post('/auth/login_token', {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      data: params.toString(),
    });

    if (!response.ok()) {
      const text = await response.text();
      throw new Error(`Login token failed: ${response.status()} - ${text}`);
    }

    if (!response.ok()) {
      const text = await response.text();
      throw new Error(`Request failed: ${response.status()} - ${text}`);
    }

    const data = await response.json();

    validatorSchema(data, userSchemas)

    return data;
  }

  // envia token no header para /users/
  async enviarHeader(token: string) {
    const response = await this.request.get('/users/', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok()) {
      const text = await response.text();
      throw new Error(`Request failed: ${response.status()} - ${text}`);
    }

    return response;

  }

  async getUserId(token: string, id: string) {
    const response = await this.request.get(`/users/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok()) {
      const text = await response.text();
      throw new Error(`Request failed: ${response.status()} - ${text}`);
    }

    const data = response;

    validatorSchema(data, userSchemas)

    return data;
  }

  async createUser(token: string, user: { email: string; password: string; role: string }) {
    const query = new URLSearchParams({
      email: user.email,
      password: user.password,
      role: user.role,
    }).toString();

    return this.request.post(`/users/?${query}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      data: {}, // corpo vazio, a API não espera JSON
    });
  }

  async updateUser(token: string, id: number, user: any) {
    return this.request.put(`/users/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      data: user
    });
  }

  async deleteUser(token: string, id: number) {
    return this.request.delete(`/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
  }
}