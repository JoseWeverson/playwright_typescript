import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../support/world';

Given('que acesso a página inicial', async function (this: CustomWorld) {
  await this.homePage.navigate();
});

Then('devo visualizar o header', async function (this: CustomWorld) {
  await expect(this.homePage.isHeaderVisible()).toBeVisible();
});

When('devo visualizar o footer', async function (this: CustomWorld) {
  await expect(this.homePage.isFooterVisible()).toBeVisible();
  await this.homePage.clickAbraSuaConta();
  await this.homePage.clickMenuInvestimentos();
  await this.homePage.nameInput('novo usuário BTG');
  await this.homePage.preencherEmail('teste@gmail.com');
  await this.homePage.cpfInput('11832147665');
  await this.homePage.telefoneInput('11 977667799');
  await this.homePage.selecionarDropdown('Estados Unidos');
});