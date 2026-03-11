import dotenv from 'dotenv';
dotenv.config();

import { Before, After, AfterStep, setDefaultTimeout, Status, ITestCaseHookParameter } from '@cucumber/cucumber';

import { CustomWorld } from './world';
import { HomePage } from '../pages/web/home-page';

import { AuthService } from '../../services/user-service';
import { loginPayLoadFactory } from '../../factories/user-factory';
import { userFactory } from '../../factories/user.factory';
import { GitHubApiFactory } from '../../factories/github-api-factory';

setDefaultTimeout(60_000);

// ======================= HELPER =======================
function getTagValue(tags: string[], prefix: string, defaultValue: string) {
  return tags.find(t => t.startsWith(prefix))?.replace(prefix, '') || defaultValue;
}

// ======================= BEFORE UI =======================
Before({ tags: '@web' }, async function (this: CustomWorld, { pickle }: ITestCaseHookParameter) {
  await this.init(true);
  this.homePage = new HomePage(this.getPage());

  const tags = pickle.tags.map(t => t.name);

  // Labels Allure via Cucumber attach
  this.attach(`Epic: ${getTagValue(tags, '@epic:', 'Default Epic')}`);
  this.attach(`Feature: ${getTagValue(tags, '@feature:', 'Default Feature')}`);
  this.attach(`Story: ${pickle.name}`);
  this.attach(`Severity: ${getTagValue(tags, '@severity:', 'normal')}`);
  this.attach(`Team: QA`);
  this.attach(`Env: ${process.env.ENV || 'staging'}`);

  this.startTime = Date.now();
});

// ======================= BEFORE API =======================
Before({ tags: '@api' }, async function (this: CustomWorld, { pickle }: ITestCaseHookParameter) {
  await this.init(false);

  const tags = pickle.tags.map(t => t.name);

  // Labels Allure via Cucumber attach
  this.attach(`Epic: ${getTagValue(tags, '@epic:', 'Área logada')}`);
  this.attach(`Feature: ${getTagValue(tags, '@feature:', 'Web')}`);
  this.attach(`Story: ${pickle.name}`);
  this.attach(`Severity: ${getTagValue(tags, '@severity:', 'Alta')}`);
  this.attach(`Team: QA`);
  this.attach(`Env: ${process.env.ENV || 'staging'}`);

  this.startTime = Date.now();

  // Auth API
  this.newUser = userFactory();
  const authService = new AuthService(this.request);
  const loginData = loginPayLoadFactory();
  const tokenResponse = await authService.login(loginData.email, loginData.password);

  this.token = tokenResponse.access_token;
  this.refresh_token = tokenResponse.refresh_token;
  this.user = loginData;

  // GitHub API
  if (!this.gitHubRequest) {
    try {
      this.gitHubRequest = await GitHubApiFactory.create();
    } catch (error) {
      console.warn('Falha ao criar contexto GitHub API.', error);
    }
  }
});

// ======================= AFTER STEP (UI) =======================
AfterStep({ tags: '@web' }, async function ({ result, pickleStep }) {
  if (!this.page) return;

  // Screenshot apenas quando o step falhar
  if (result?.status === Status.FAILED) {
    const screenshot = await this.page.screenshot({ fullPage: true });

    // ✅ Attach correto para Allure
    this.attach(screenshot, 'image/png');
  }
});

// ======================= AFTER SCENARIO =======================
After(async function (this: CustomWorld, { result }: ITestCaseHookParameter) {
  const duration = this.startTime ? Date.now() - this.startTime : 0;
  this.attach(`Duration: ${duration}ms`);

  if (!this.page) return;
  const screenshot = await this.page.screenshot({ fullPage: true });
  // Apenas marca status via attach
  switch (result?.status) {
    case Status.PASSED:
      this.attach('Cenário Passed ✅');
      // ✅ Attach correto para Allure
      this.attach(screenshot, 'image/png');
      break;
    case Status.FAILED:
      this.attach('Cenário Failed ❌');
      // ✅ Attach correto para Allure
      this.attach(screenshot, 'image/png');
      break;
    case Status.SKIPPED:
      this.attach('Cenário Skipped ⏭');
      // ✅ Attach correto para Allure
      this.attach(screenshot, 'image/png');
      break;
    default:
      this.attach('Cenário Unknown ❓');
      // ✅ Attach correto para Allure
      this.attach(screenshot, 'image/png');
      break;
  }

  // Fecha navegador e recursos da API
  await this.close();
});