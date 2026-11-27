
import { APIRequestContext, APIResponse } from '@playwright/test';

export interface BookingRequest {
  roomid: number;
  firstname: string;
  lastname: string;
  depositpaid: boolean;
  bookingdates: {
    checkin: string;
    checkout: string;
  };
  email: string;
  phone: string;
}

export interface BookingResponse {
  bookingid: number;
  roomid: number;
  firstname: string;
  lastname: string;
  depositpaid: boolean;
  bookingdates: {
    checkin: string;
    checkout: string;
  };
}

export class BookingApi {
  constructor(
    private readonly request: APIRequestContext
  ) {}

  async createBooking(
    data: BookingRequest
  ): Promise<APIResponse> {
    return this.request.post('/ui-api/booking', {
      data,
    });
  }
}
