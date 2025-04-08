/* eslint-disable prettier/prettier */
import * as dotenv from 'dotenv';
dotenv.config();

export interface IEnvironment {
  MAILER: {
    SMTP: string;
    HOST: string;
    PORT: string;
    EMAIL: string;
    PASSWORD: string;
  };
  DB: {
    HOST: string;
    PORT: string;
    USERNAME: string;
    PASSWORD: string;
  };
  SECRETS:{
    JWT_SECRET:string
  }
}

export const ENVIRONMENT: IEnvironment = {
  MAILER: {
    SMTP: process.env.AUTH_SMTP,
    HOST: process.env.AUTH_HOST,
    PORT: process.env.AUTH_PORT,
    EMAIL: process.env.AUTH_EMAIL,
    PASSWORD: process.env.AUTH_PASSWORD,
  },
  DB: {
    HOST: process.env.DB_POST,
    PORT: process.env.DB_PORT,
    USERNAME: process.env.DB_USERNAME,
    PASSWORD: process.env.DB_PASSWORD,
  },
  SECRETS:{
    JWT_SECRET:process.env.JWT_SECRET
  }
};
