import merge from 'lodash/merge';
import dotenv from 'dotenv';
import { ENVIRONMENTS } from 'constants/env';

dotenv.config({
  debug: true,
});

const env = process.env.NODE_ENV || ENVIRONMENTS.dev;

const config = {
  base: {
    env,
    host : process.env.API_HOST,
    port : process.env.API_PORT,
    db   : {
      mongo: {
        db         : process.env.MONGO_DB_NAME,
        host       : process.env.MONGO_DB_HOST,
        port       : process.env.MONGO_DB_PORT,
        user       : process.env.MONGO_DB_USER,
        pass       : process.env.MONGO_DB_PASS,
        authSource : process.env.MONGO_DB_AUTH_SOURCE,
      },
      mysql: {
        db   : process.env.DB_NAME,
        host : process.env.DB_HOST,
        port : process.env.DB_PORT,
        user : process.env.DB_USER,
        pass : process.env.DB_PASS,
      },
      sync  : process.env.DB_SYNC,
      alter : process.env.DB_ALTER,
    },
    APP: {
      WEB_URL: process.env.WEB_APP_URL,
    },
    GAUTH: {
      CLIENT_ID         : process.env.GAUTH_CLIENT_ID,
      ANDROID_CLIENT_ID : process.env.ANDROID_GAUTH_CLIENT_ID,
      IOS_CLIENT_ID     : process.env.IOS_GAUTH_CLIENT_ID,
    },
    DISCORD: {
      CLIENT_ID     : process.env.DISCORD_CLIENT_ID,
      CLIENT_SECRET : process.env.DISCORD_CLIENT_SECRET,
      REDIRECT_URI  : process.env.DISCORD_REDIRECT_URI,
      API_ENDPOINT  : process.env.DISCORD_API_ENDPOINT,
    },
    FB: {
      API_ENDPOINT : process.env.FACEBOOK_API_ENDPOINT,
      APP_ID       : process.env.FACEBOOK_APP_ID,
      APP_SECRET   : process.env.FACEBOOK_APP_SECRET,
      APP_REDIRECT : process.env.FACEBOOK_APP_REDIRECT,
    },
    S3: {
      bucket : process.env.BUCKET,
      prefix : `${env}`,
    },
    crons: {
      enabled: process.env.CRONS_ENABLED === 'true',
    },
    auth: {
      jwtToken: process.env.JWT_TOKEN,
    },
    EMAIL: {
      user    : process.env.EMAIL_USER,
      pass    : process.env.EMAIL_PASS,
      support : process.env.SUPPORT_EMAIL,
    },
    CDN: {
      id: process.env.CDN_URL,
    },
    otp: {
      length: process.env.OTP_LENGTH,
    },
    razorPay: {
      id        : process.env.RAZOYPAY_ID,
      secret_id : process.env.RAZOR_PAY_CLIENT_ID,
    },
    TIME_ZONE: process.env.TIME_ZONE || 'Asia/Kolkata',
  },
  [ENVIRONMENTS.dev]     : {},
  [ENVIRONMENTS.test]    : {},
  [ENVIRONMENTS.staging] : {},
  [ENVIRONMENTS.prod]    : {},
};

const ENV_CONFIG = merge(config.base, config[env]);

export default ENV_CONFIG;
