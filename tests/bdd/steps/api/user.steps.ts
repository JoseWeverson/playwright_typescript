import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../support/world';
import { userFactory } from '../../../factories/user.factory';
import { allure } from 'allure-playwright';

/**
 * =====================================================
 * CREATE USER
 * =====================================================
 */

Given('que eu possuo um usuário', async function (this: CustomWorld) {
  this.newUser = userFactory();

  if (!this.token) {
    throw new Error('Token não inicializado');
  }
});

When('eu crio o usuário via API', async function (this: CustomWorld) {
  if (!this.userService_ || !this.token) {
    throw new Error('Dependências não inicializadas');
  }

  this.createdUser = await this.userService_.create(
    this.token,
    this.newUser
  );

  allure.attachment(
    'Usuário Criado',
    JSON.stringify(this.createdUser, null, 2),
    'application/json'
  );
});

Then('o usuário deve ser criado com sucesso na base', function (this: CustomWorld) {
  expect(this.createdUser).toBeDefined();

  expect(this.createdUser).toEqual(
    expect.objectContaining({
      id: expect.any(Number),
      email: this.newUser.email,
      role: this.newUser.role,
    })
  );
});


/**
 * =====================================================
 * UPDATE USER
 * =====================================================
 */

Given('que existe um usuário cadastrado para update', async function (this: CustomWorld) {
  if (!this.userService_ || !this.token) {
    throw new Error('Dependências não inicializadas');
  }

  this.createdUser = await this.userService_.create(
    this.token,
    userFactory()
  );
});

When('eu atualizo o usuário', async function (this: CustomWorld) {
  if (!this.createdUser?.id) {
    throw new Error('Usuário não criado');
  }

  const updatedPayload = {
    ...this.createdUser,
    password: 'NovaSenha123!'
  };

  this.updatedUser = await this.userService_.update(
    this.token,
    this.createdUser.id,
    updatedPayload
  );

  allure.attachment(
    'Usuário Atualizado',
    JSON.stringify(this.updatedUser, null, 2),
    'application/json'
  );
});

Then('o usuário deve ser atualizado com sucesso__', function (this: CustomWorld) {
  expect(this.updatedUser).toBeDefined();

  // expect(this.updatedUser.id).toBe(this.user.id);

  expect(this.updatedUser).toEqual(
    expect.objectContaining({
      // id: expect.any(String),
      email: expect.any(String),
      password: expect.any(String),
      role: expect.any(String),
    })
  );

});


/**
 * =====================================================
 * DELETE USER
 * =====================================================
 */

Given('que existe um usuário para exclusão', async function (this: CustomWorld) {
  if (!this.userService_ || !this.token) {
    throw new Error('Dependências não inicializadas');
  }

  this.createdUser = await this.userService_.create(
    this.token,
    userFactory()
  );
});

When('eu deleto o usuário', async function (this: CustomWorld) {
  if (!this.createdUser?.id) {
    throw new Error('Usuário não criado');
  }

  await this.userService_.delete(
    this.token,
    this.createdUser.id
  );

  this.deletedUserId = this.createdUser.id;

  allure.attachment(
    'Usuário Deletado',
    JSON.stringify({ id: this.deletedUserId }, null, 2),
    'application/json'
  );

});

Then('o usuário não deve mais existir', async function (this: CustomWorld) {
  if (!this.deletedUserId) {
    throw new Error('ID do usuário não definido');
  }

  const response = await this.userService_.getById(
    this.token,
    this.id
  );

  return response;
});