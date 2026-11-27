
import { APIRequestContext, APIResponse } from '@playwright/test';

export interface ContactRequest {
  name: string;
  email: string;
  phone: string;
  subject: string;
  description: string;
}

export interface ContactResponse {
  success: boolean;
}

export class ContactApi {
  constructor(
    private readonly request: APIRequestContext
  ) {}

  async sendMessage(
    data: ContactRequest
  ): Promise<APIResponse> {
    return this.request.post('/ui-api/message', {
      data,
    });
  }
}
