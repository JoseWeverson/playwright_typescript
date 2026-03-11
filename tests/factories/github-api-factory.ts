import { request, APIRequestContext } from '@playwright/test'
import { env } from '../bdd/config/env';


export class GitHubApiFactory {
    static async create(): Promise<APIRequestContext> {
        return request.newContext({
            baseURL: env.URL_GIT,
            extraHTTPHeaders: {
                Authorization: `Bearer ${process.env.API_GITHUB}`,
                Accept: "application/vnd.github+json",
                "Content-Type": "application/json"
            }
        });
    }
}
