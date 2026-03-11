
import { APIRequestContext, APIResponse, expect } from '@playwright/test';

export interface UserPayload {
  email: string;
  password: string;
  role: string;
}

export class UserService {
  constructor(private readonly request: APIRequestContext) {}

  private headers(token: string) {
    return {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json'
    };
  }

  private async validate(response: APIResponse, expected: number) {
    const body = await response.text();
    expect(response.status(), body).toBe(expected);
  }

  async create(token: string, payload: UserPayload) {
    const query = new URLSearchParams({
      email: payload.email,
      password: payload.password,
      role: payload.role
    }).toString();

    const response = await this.request.post(`/users/?${query}`, {
      headers: this.headers(token),
      data: {} // corpo vazio, pois API não espera JSON
    });

    await this.validate(response, 201);

    return response.json(); // ⚠️ importante
  }

  async update(token: string, id: number, payload: UserPayload) {
    const response = await this.request.put(`/users/${id}`, {
      headers: {
        ...this.headers(token),
        'Content-Type': 'application/json'
      },
      data: payload
    });

    await this.validate(response, 200);

    return response.json();
  }

  async delete(token: string, id: number) {
    const response = await this.request.delete(`/users/${id}`, {
      headers: this.headers(token)
    });

    await this.validate(response, 204);

    return response;
  }

  async getById(token: string, id: number) {
    const response = await this.request.get(`/users/${id}`, {
      headers: this.headers(token)
    });

    return response;
  }

  async getAllsUsers(token: string){
    const response = await this.request.get('/users/', {
      headers: this.headers(token)
    });

    await this.validate(response, 200);

    return response;

  }
}