import { APIRequestContext } from '@playwright/test';

export class AuthService_ {
    constructor(private request: APIRequestContext) {
        if (!request) {
            throw new Error('APIRequestContext não foi inicializado.');
        }
    }

    async login(email: string, password: string) {
        const response = await this.request.post('/users/login', {
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            },
            data: {
                username: email,
                password: password
            }
        });

        const responseBody = await response.text();

        if (response.status() !== 200) {
            throw new Error(
                `Erro no login:
            Status: ${response.status()}
            Body: ${responseBody}`
            );
        }

        try {
            return JSON.parse(responseBody);
        } catch {
            throw new Error('Resposta do login não é um JSON válido.');
        }
    }
}