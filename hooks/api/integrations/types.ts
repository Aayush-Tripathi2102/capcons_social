// hooks/api/integrations/types.ts
export interface TIntegrationEnableResponse {
  integrations: {
    payu: boolean;
    razorpay: boolean;
    stripe: boolean;
    metapixel: boolean;
    sendgrid: boolean;
    ga4: boolean;
    ga4_authorization: boolean;
    gokwik: boolean;
    moengage: boolean;
    shipway: boolean;
  };
  message: string;
}

export interface TIntegrationDetails {
  sendgrid_api: string;
  ga4: {
    property_id: string;
    google_id: string;
    gtm_id: string;
    rtoken: string;
    atoken: string;
  };
  meta_pixel_summary: string;
  stripe_secret: string;
  stripe_webhook_secret: string;
  razorpay_key: string;
  razorpay_salt: string;
  payu_key: string;
  payu_salt: string;
  gokwik: {
    env: string;
    merchant_id: string;
    secret: string;
    api_secret: string;
    app_id: string;
  };
  moengage: {
    app_id: string;
    cluster: string;
    debug_logs: number;
  };
  ses: {
    access_key: string;
    secret_key: string;
    lambda_url: string;
  };
}

export interface TIntegrationDataResponse {
  details: TIntegrationDetails;
  message: string;
}

export interface TNormalizedIntegrationDetails {
  sendgrid_api: string;
  ga4: TIntegrationDetails["ga4"];
  meta_pixel_summary: string;
  stripe: {
    secret: string;
    webhook_secret: string;
  };
  razorpay: {
    key: string;
    salt: string;
  };
  payu: {
    key: string;
    salt: string;
  };
  gokwik: TIntegrationDetails["gokwik"];
  moengage: TIntegrationDetails["moengage"];
  ses: TIntegrationDetails["ses"];
}
