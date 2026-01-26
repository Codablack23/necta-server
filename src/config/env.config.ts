/* eslint-disable prettier/prettier */
import * as dotenv from 'dotenv';
dotenv.config();

export interface IEnvironment {
  MAILER: {
    SMTP: string;
    HOST: string;
    PORT: number;
    EMAIL: string;
    PASSWORD: string;
  };
  DB: {
    HOST: string;
    PORT: string;
    USERNAME: string;
    PASSWORD: string;
  };  
  OAUTH: {
    GOOGLE_OAUTH_CLIENT_ID: string;
    GOOGLE_MAPS_API_KEY:string;
  };
  STORAGE: {
    BACKBLAZE_STORAGE_BUCKET: string;
    BACKBLAZE_STORAGE_APP_KEY: string;
    BACKBLAZE_STORAGE_BUCKET_ID: string;
    BACKBLAZE_STORAGE_APP_KEY_ID: string;
    BACKBLAZE_STORAGE_BUCKET_ENDPOINT: string;
    BUNNY_ACCESS_KEY: string;
  };
  SECRETS:{
    JWT_SECRET:string,
    ZOHO_TOKEN:string,
  },
  PAYSTACK:{
    PAYSTACK_SECRET:string,
    PAYSTACK_SECRET_LIVE:string,
  },
  ADMIN:{
    ROOT_ADMIN_PASSWORD:string,
  }
}

export const ENVIRONMENT: IEnvironment = {
  MAILER: {
    SMTP: process.env.MAILER_SMTP,
    HOST: process.env.MAILER_HOST,
    PORT: process.env.MAILER_PORT ? +process.env.MAILER_PORT:587,
    EMAIL: process.env.MAILER_EMAIL,
    PASSWORD: process.env.MAILER_PASSWORD,
  },
  DB: {
    HOST: process.env.DB_POST,
    PORT: process.env.DB_PORT,
    USERNAME: process.env.DB_USERNAME,
    PASSWORD: process.env.DB_PASSWORD,
  },
  SECRETS:{
    JWT_SECRET:process.env.JWT_SECRET,
    ZOHO_TOKEN:process.env.ZOHO_TOKEN,
  },
  PAYSTACK:{
    PAYSTACK_SECRET:process.env.PAYSTACK_SECRET,
    PAYSTACK_SECRET_LIVE:process.env.PAYSTACK_SECRET_LIVE,
  },
  STORAGE:{
    BACKBLAZE_STORAGE_BUCKET:process.env.BACKBLAZE_STORAGE_BUCKET,
    BACKBLAZE_STORAGE_APP_KEY:process.env.BACKBLAZE_STORAGE_APP_KEY,
    BACKBLAZE_STORAGE_BUCKET_ID:process.env.BACKBLAZE_STORAGE_BUCKET_ID,
    BACKBLAZE_STORAGE_APP_KEY_ID:process.env.BACKBLAZE_STORAGE_APP_KEY_ID,
    BACKBLAZE_STORAGE_BUCKET_ENDPOINT:process.env.BACKBLAZE_STORAGE_BUCKET_ENDPOINT,
    BUNNY_ACCESS_KEY:process.env.BUNNY_ACCESS_KEY
  },
  OAUTH:{
    GOOGLE_OAUTH_CLIENT_ID:process.env.GOOGLE_OAUTH_CLIENT_ID,
    GOOGLE_MAPS_API_KEY:process.env.GOOGLE_MAPS_API_KEY,
  } ,
  ADMIN:{
    ROOT_ADMIN_PASSWORD:process.env.ROOT_ADMIN_PASSWORD,
  }

};
