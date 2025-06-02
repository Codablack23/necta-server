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
  SECRETS:{
    JWT_SECRET:string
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
    JWT_SECRET:process.env.JWT_SECRET
  }
};
