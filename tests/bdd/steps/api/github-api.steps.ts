
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { GitHubService } from '../../../services/git-hub-service';
import { CustomWorld } from '../../support/world';

Given('I create a new GitHub issue with title {string}', async function (this: CustomWorld, title: string) {
  const service = new GitHubService(this.gitHubRequest);
  this.response = await service.createIssue(title, 'Created via Playwright + Cucumber');
  this.responseBody = await this.response.json();
  this.issueNumber = this.responseBody.number;
  console.log(this.issueNumber.number)
});

When('I get the created issue', async function (this: CustomWorld) {
  const service = new GitHubService(this.gitHubRequest);
  this.response = await service.getIssue(this.issueNumber);
  this.responseBody = await this.response.json();
  console.log(this.responseBody)
});

When('I close the created issue', async function (this: CustomWorld) {
  const service = new GitHubService(this.gitHubRequest);
  this.response = await service.deleteIssue(this.issueNumber);
  this.responseBody = await this.response.json();
});

Then('the response status should be {int}', function (this: CustomWorld, statusCode: number) {
  expect(this.response.status()).toBe(statusCode);
  console.log(statusCode)
});

Then('the issue title should be {string}', function (this: CustomWorld, expectedTitle: string) {
  expect(this.responseBody.title).toBe(expectedTitle);
  console.log(this.responseBody.title)
});

Then('the issue should be closed', function (this: CustomWorld) {
  expect(this.responseBody.state).toBe('closed');
  console.log(this.responseBody.state)
});