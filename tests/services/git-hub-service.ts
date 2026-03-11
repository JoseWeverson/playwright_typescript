import { APIRequestContext, APIResponse } from "@playwright/test";

export class GitHubService {
  constructor(private request: APIRequestContext) {
    if (!request) {
      throw new Error('APIRequestContext não foi inicializado.');
    }
  }

  async createIssue(title: string, body: string): Promise<APIResponse> {
    const response = await this.request.post(
      `/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/issues`,
      {
        data: { title, body }
      }
    );

    return response;
  }

  async getIssue(issueNumber: number): Promise<APIResponse> {
    const responseGet = await this.request.get(`/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/issues/${issueNumber}`,
    )
    return responseGet;
  }

  async deleteIssue(issueNumber: number): Promise<APIResponse> {
    const response = await this.request.patch(`/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/issues/${issueNumber}`,
        {
            data: {state: 'closed'}
        }
    );
    return response;
  }
}