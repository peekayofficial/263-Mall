declare module "paynow" {
  export class PaynowPayment {
    reference: string;
    authEmail: string;
    add(title: string, amount: number): void;
  }

  export class InitResponse {
    success: boolean;
    hasRedirect: boolean;
    redirectUrl?: string;
    error?: string;
    pollUrl?: string;
    instructions?: string;
    status?: string;
  }

  export class StatusResponse {
    reference?: string;
    amount?: string;
    paynowReference?: string;
    pollUrl?: string;
    status?: string;
    error?: string;
  }

  export class Paynow {
    integrationId: string;
    integrationKey: string;
    resultUrl: string;
    returnUrl: string;

    constructor(
      integrationId: string,
      integrationKey: string,
      resultUrl: string,
      returnUrl: string
    );

    createPayment(reference: string, authEmail: string): PaynowPayment;
    send(payment: PaynowPayment): Promise<InitResponse | null | undefined>;
    sendMobile(
      payment: PaynowPayment,
      phone: string,
      method: string
    ): Promise<InitResponse | null | undefined>;
    pollTransaction(url: string): Promise<InitResponse | null | undefined>;
    parseStatusUpdate(response: string): StatusResponse;
  }
}
