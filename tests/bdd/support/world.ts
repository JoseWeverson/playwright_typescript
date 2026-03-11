import { setWorldConstructor, World } from '@cucumber/cucumber';
import { chromium, Browser, Page, APIRequestContext, request } from 'playwright';
import { HomePage } from '../pages/web/home-page';
import { AuthService } from '../../services/user-service';
import { AuthService_ } from '../../services/ajuste/auth.service';
import { UserService } from '../../services/ajuste/user.service';

export class CustomWorld extends World {
    issueNumber: Number | any;
  newUser: any;
  factory: any;
  homePage!: HomePage;
  browser?: Browser;
  page?: Page;
  request!: APIRequestContext;
  gitHubRequest!: APIRequestContext;
  pickle: any;
  token: any;
  id: any;
  usersResponse: any;
  user: any;
  refresh_token: any;
  AuthService!: AuthService;
  createdUser: any;
  updatedUser: any;
  updatedUserResponse: any
  deletedUserId: any;
  authService_!: AuthService_;
  userService_!: UserService;
  updatedPayload: any;
  stepStart: number | undefined;
  startTime: number | undefined;
  response: any;
  responseBody: any;
  idUser: any;

  // outras propriedades...

  getPage(): Page {
    if (!this.page) throw new Error('Page não inicializada. Use @ui.');
    return this.page;
  }

  async init(isUI = true) {
    this.request = await request.newContext({ baseURL: process.env.API_URL });
    this.AuthService = new AuthService(this.request);
    this.authService_ = new AuthService_(this.request);
    this.userService_ = new UserService(this.request);

    // // Se quiser, pode sobrescrever o token com login específico
    // const loginData = {
    //   email: process.env.LOGIN_EMAIL!,
    //   password: process.env.LOGIN_PASSWORD!
    // };

    // const loginResponse = await this.authService_.login(loginData.email, loginData.password);
    // this.token = loginResponse.access_token;
    // this.refresh_token = loginResponse.refresh_token;
    // this.user = loginData;

    // console.log('Token inicializado para CRUD:', this.token);


    if (isUI) {
      this.browser = await chromium.launch({
        headless: process.env.HEADLESS === 'true',
        args: ['--start-maximized'],
      });
      const context = await this.browser.newContext({ viewport: null });
      this.page = await context.newPage();
    }
  }

  async close() {
    if (this.browser) await this.browser.close();
    if (this.request) await this.request.dispose();
  }
}

setWorldConstructor(CustomWorld);
