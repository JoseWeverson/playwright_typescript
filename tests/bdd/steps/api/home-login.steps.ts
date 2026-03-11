import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { loginPayLoadFactory } from '../../../factories/user-factory';
import { CustomWorld } from '../../support/world';
import assert from 'assert';
import { allure } from 'allure-playwright';

/**
 * ==============================
 * LOGIN VIA API (Token)
 * ==============================
 */
Given('que eu faço login via API', async function (this: CustomWorld) {
  const loginData = loginPayLoadFactory();

  const tokenResponse = await this.AuthService.login(loginData.email, loginData.password);

  expect(tokenResponse.access_token).toBeDefined();
  expect(tokenResponse.refresh_token).toBeDefined();

  this.token = tokenResponse.access_token;
  this.refresh_token = tokenResponse.refresh_token;
  this.user = loginData;

  console.log('Login realizado:', this.user.email);
});

When('eu acesso a API com o token', async function (this: CustomWorld) {
  const response = await this.AuthService.enviarHeader(this.token);
  expect(response.status()).toBe(200);

  this.usersResponse = await response.json();
  console.log('Usuários retornados:', this.usersResponse.length ?? 1);
});

Then('devo receber um token válido', async function (this: CustomWorld) {
  expect(this.token).toBeDefined();
  expect(this.refresh_token).toBeDefined();

  console.log('Access token:', this.token, '\nRefresh token:', this.refresh_token);
});

/**
 * ==============================
 * LISTAR USUÁRIOS
 * ==============================
 */
When('que eu obtenho o token via token', async function (this: CustomWorld) {
  const response = await this.AuthService.enviarHeader(this.token);
  expect(response.status()).toBe(200);

  this.usersResponse = await response.json();
  console.log('Lista de usuários:', this.usersResponse);
});

Then('devo receber a lista de usuários', async function (this: CustomWorld) {
  expect(this.usersResponse).toBeDefined();
  expect(Array.isArray(this.usersResponse)).toBe(true);

  console.log(`Total de usuários: ${this.usersResponse.length}`);
  this.usersResponse.forEach((u: any, i: number) => console.log(`Usuário ${i}:`, `\nId ${u.id}:`, `\nE-Mail: ${u.email}`, `\nTipo de usuário: ${u.role}`));
  console.log("ID aleatório selecionado:", this.usersResponse[0].id);
});

/**
 * ==============================
 * FALHA PROPOSITAL PARA ALLURE
 * ==============================
 */
When('eu valido o token', function (this: CustomWorld) {
  try {
    assert.ok(this.token, 'Token inválido ou não definido');
  } catch (error) {
    allure.attachment('Erro capturado', String(error), 'text/plain');
    throw error; // Marca o cenário como FAILED
  }
});

Then('deve falhar e registrar no Allure', function () {
  try {
    const status = 500;
    assert.equal(status, 201);
    expect(status).toBe(201)
  } catch (error) {
    allure.attachment('Erro capturado', String(error), 'text/plain');
    throw error; // Marca o cenário como FAILED
  }
});

When('eu valido o token_', function (this: CustomWorld) {
  try {
    assert.ok(status, 'Token válido ou não definido');
  } catch (error) {
    allure.attachment('Erro capturado', String(error), 'text/plain');
    throw error; // Marca o cenário como FAILED
  }
});
Then('deve bloquear e registrar no Allure', function () {
  try {
    assert.ok(this.token, 'Token válido ou não definido');
  } catch (error) {
    allure.attachment('Erro capturado', String(error), 'text/plain');
    throw error; // Marca o cenário como FAILED
  }
});

Given('eu chamo um step que nao existe', () => {
  // Cenário contralado para ficar com status UNKNOWN.
});

Given('eu pulo esse cenário', function () {
  this.skip(); // Marca como SKIPPED
});

/**
 * ==============================
 * CONSULTAR USUÁRIO POR ID
 * ==============================
 */

When('que eu obtenho o token via token no header', async function (this: CustomWorld) {
  // 1. Recupera lista de usuários
  const listResponse = await this.AuthService.enviarHeader(this.token!);
  const users = await listResponse.json(); // 'users' é o array que vem da API

  if (!Array.isArray(users) || users.length === 0) {
    throw new Error('Nenhum usuário encontrado na API.');
  }

  // 2. Seleciona um ID ALEATÓRIO da lista recebida
  const randomIndex = Math.floor(Math.random() * users.length);
  const selectedUser = users[randomIndex];

  // 3. Armazena no context (this) para os próximos passos
  this.id = String(selectedUser.id);
  console.log('ID Aleatório selecionado:', this.id);

  // 4. Consulta o usuário específico usando o ID aleatório
  const response = await this.AuthService.getUserId(this.token!, this.id);
  expect(response.status()).toBe(200);

  // 5. Armazena a resposta do usuário único
  this.usersResponse = await response.json();
  console.log('Dados do usuário consultado:', this.usersResponse);
});

Then('devo receber o usuário valido com id especifico', function (this: CustomWorld) {
  expect(this.usersResponse).toBeDefined();
  // Compara o ID da resposta (número) com o ID que sorteamos (convertido para número)
  expect(Number(this.usersResponse.id)).toBe(Number(this.id));

  console.log(`Sucesso! ID: ${this.usersResponse.id}, Email: ${this.usersResponse.email}`);
});


interface UserPayload {
  email: string;
  password: string;
  role: string;
}

/**
 * ==============================
 * CRIAR USUÁRIO (POST)
 * ==============================
 */
Given('que eu tenho um novo usuário para criar', function (this: CustomWorld) {
  // Payload exemplo
  this.newUser = {
    email: `user${Date.now()}@example.com`, // e-mail único
    password: 'Password123!',
    role: 'admin', // ou 'user' conforme a API
  };

  console.log('Novo usuário a criar:', this.newUser);
});

When('eu envio a requisição de criação do usuário', async function (this: CustomWorld) {
  const response = await this.AuthService.createUser(this.token, this.newUser);
  expect(response.status()).toBe(201);

  const body = await response.json();
  this.createdUser = body;

  allure.attachment('Usuário criado', JSON.stringify(body, null, 2), 'application/json');
  console.log('Usuário criado:', this.createdUser);
});

Then('o usuário deve ser criado com sucesso', function (this: CustomWorld) {
  expect(this.createdUser).toBeDefined();
  expect(this.createdUser.email).toBe(this.newUser.email);
  expect(this.createdUser.role).toBe(this.newUser.role);
  console.log('Usuário criado com sucesso:', this.createdUser);

  console.log('Usuário criado com sucesso:', this.createdUser.id);
  console.log('Usuário criado com sucesso:', this.createdUser.email);
});


/**
 * ==============================
 * ATUALIZAR USUÁRIO (PUT/PATCH)
 * ==============================
 */
Given('que eu tenho alterações para o usuário', async function (this: CustomWorld) {

  const newUser = {
    email: `user${Date.now()}@example.com`,
    password: 'Password123!',
    role: 'admin'
  };

  const response = await this.AuthService.createUser(this.token!, newUser);
  this.createdUser = await response.json();

  console.log('Usuário criado para update:', this.createdUser);
});

When('eu envio a requisição de atualização do usuário_', async function (this: CustomWorld) {

  if (!this.createdUser?.id) {
    throw new Error('ID do usuário não encontrado.');
  }

  const response = await this.AuthService.updateUser(
    this.token,
    this.createdUser.id,
    this.createdUser
  );

  console.log('Status update:', response.status());
  console.log('Body update:', await response.text());

  expect(response.status()).toBe(200);

  this.updatedUserResponse = await response.json();

  console.log('Usuário atualizado:', this.updatedUserResponse);
});

Then('o usuário deve ser atualizado com sucesso', function (this: CustomWorld) {
  expect(this.updatedUserResponse).toBeDefined();
  expect(this.updatedUserResponse.role).toBe(this.updatedUserResponse.role);
  expect(this.updatedUserResponse.password).toBeDefined();
});


/**
 * ==============================
 * DELETAR USUÁRIO (Feature independente)
 * ==============================
 */


When('eu envio a requisição para deletar o usuário_', async function (this: CustomWorld) {

  const newUser = {
    email: `user${Date.now()}@example.com`,
    password: 'Password123!',
    role: 'admin'
  };

  const response = await this.AuthService.createUser(this.token!, newUser);

  expect(response.status()).toBe(201);

  this.createdUser = await response.json();

  console.log('Usuário criado para delete:', this.createdUser);

  if (!this.createdUser?.id) {
    throw new Error('ID do usuário não encontrado para delete.');
  }

  const response_ = await this.AuthService.deleteUser(
    this.token!,
    this.createdUser.id
  );

  console.log('Status delete:', response_.status());

  expect(response_.status()).toBe(204);

  this.deletedUserId = this.createdUser.id;

  allure.attachment(
    'Usuário deletado',
    JSON.stringify({ id: this.deletedUserId }, null, 2),
    'application/json'
  );

});


Then('o usuário deve ser removido com sucesso_', async function (this: CustomWorld) {
  let errorResponse;

  try {
   
    await this.AuthService.getUserId(this.token!, this.createdUser.id);
  } catch (error: any) {

    errorResponse = error;
  }

  
  expect(errorResponse.message).toContain("404");
  
  console.log("Usuário não encontrado como esperado:", errorResponse.message);
});