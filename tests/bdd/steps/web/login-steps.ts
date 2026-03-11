import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../support/world';

When('clico em Abra sua conta aqui', async function (this: CustomWorld) {
  await this.homePage.clickAbraSuaConta();
});

When('clico no menu Investimentos', async function (this: CustomWorld) {
  await this.homePage.clickMenuInvestimentos();
});

When('preencho o nome {string}', async function (this: CustomWorld, nome: string) {
  await this.homePage.nameInput(nome);
});

When('preencho o email {string}', async function (this: CustomWorld, email: string) {
  await this.homePage.preencherEmail(email);
});

When('preencho o CPF {string}', async function (this: CustomWorld, cpf: string) {
  await this.homePage.cpfInput(cpf);
});

When('preencho o telefone {string}', async function (this: CustomWorld, telefone: string) {
  await this.homePage.telefoneInput(telefone);
});

When('seleciono o país {string}', async function (this: CustomWorld, pais: string) {
  await this.homePage.selecionarDropdown(pais);
});

Then("o formulário deve estar preenchido corretamente", async function (this: CustomWorld) {
  // validação final
});
