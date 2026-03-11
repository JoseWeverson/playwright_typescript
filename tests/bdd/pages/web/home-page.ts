import { Page } from 'playwright';
import { HomeElements } from '../../Elements/ui/home-elements';
import { env } from '../../config/env';
import { expect } from '@playwright/test';


export class HomePage {
  static isHeaderVisible(): any {
    throw new Error('Method not implemented.');
  }
  static navigate() {
    throw new Error('Method not implemented.');
  }
  private elements = new HomeElements();

  constructor(private page: Page) {}

  async navigate() {
    await this.page.goto(env.BASE_URL);
  }

  isHeaderVisible() {
    return this.page.locator(this.elements.header);
  }

  isFooterVisible() {
    return this.page.locator(this.elements.footer);
  }

  async clickAbraSuaConta() {
    await this.page.click(this.elements.btnAbraSuaConta);
  }

  async clickMenuInvestimentos() {
    const buttonVisible = this.page.getByRole('link', 
      {name: 'Abra sua conta de investimentos'});
      if (await buttonVisible.isVisible){
        await buttonVisible.click();
      }
  }
  
  async cpfInput(cpf: string) {
  const nameInput = this.page.locator(this.elements.btgCpf);
    if (!(await nameInput.isVisible())) {
      throw new Error('Campo de CPF não está visível!');
    }
    await nameInput.waitFor({ state: 'visible', timeout: 10000 });
    await nameInput.fill(cpf);
  }
  async nameInput(name: string) {
  const nameInput = this.page.locator(this.elements.nameInput);
    await nameInput.waitFor({ state: 'visible', timeout: 20000 });
    if (!(await nameInput.isVisible())) {
      throw new Error('Campo de Name não está visível!');
    }
    // await nameInput.waitFor({ state: 'visible', timeout: 20000 });
    await nameInput.fill(name);
  }
  async preencherEmail(email: string) {
  const input = this.page.locator(this.elements.btgEmail_);
    if (!(await input.isVisible())) {
      throw new Error('Campo de email não está visível!');
    }
    await input.waitFor({ state: 'visible', timeout: 10000 });
    await input.fill(email);
  }

  async telefoneInput(telefone: string) {
  const input = this.page.locator(this.elements.telefoneInput);
    if (!(await input.isVisible())) {
      throw new Error('Campo de Telefone não está visível!');
    }
    await input.waitFor({ state: 'visible', timeout: 10000 });
    await input.fill(telefone);
  }
async selecionarDropdown(opcao: string) {
  //Localiza o btg-select — se precisar pode filtrar por atributo, id, classe, etc.
    const select = this.page.locator('btg-select.domicileCountry'); // ajuste o seletor para o seu caso

  //Espera o btg-select estar no DOM
    await select.waitFor({ state: 'attached', timeout: 10000 });

  //Abre o dropdown clicando no container dentro do shadowRoot
    const containerHandle = await select.evaluateHandle((el) => {
      const shadow = el.shadowRoot;
      if (!shadow) return null;
    //container que abre dropdown
      return shadow.querySelector('div.container');
    });

    const container = containerHandle.asElement();
    if (!container) throw new Error('Container não encontrado no shadow root');

    await container.click({ force: true });

  //Espera a lista de opções ficar visível no shadowRoot
  //Re-obtem o shadowRoot para garantir o estado atualizado
    const listHandle = await select.evaluateHandle((el) => {
      const shadow = el.shadowRoot;
      if (!shadow) return null;
      const options = shadow.querySelector('div.options.has-label.show');
      return options;
    });

    const optionsList = listHandle.asElement();
    if (!optionsList) throw new Error('Lista de opções não está visível!');

  //Localiza a opção `<li>` dentro da lista pelo texto (opção exata)
    const optionHandle = await select.evaluateHandle(
      (el, opcao) => {
        const shadow = el.shadowRoot;
        if (!shadow) return null;
        const options = shadow.querySelector('div.options.has-label.show');
        if (!options) return null;
        const items = Array.from(options.querySelectorAll('li'));
        return items.find(item => item.textContent?.trim() === opcao) || null;
      },
      opcao
    );

    const option = optionHandle.asElement();
    if (!option) throw new Error(`Opção "${opcao}" não encontrada no dropdown!`);

    //Clica na opção encontrada
    await option.click();
  }

}

