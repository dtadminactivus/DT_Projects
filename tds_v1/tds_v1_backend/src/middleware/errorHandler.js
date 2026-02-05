import logger from 'libs/logger';

export default function ErrorHandler() {
  return async (ctx, next) => {
    try {
      await next();
    }
    catch (err) {
      ctx.status = err.statusCode || err.status || 500;
      ctx.body = err.toJSON ? { message: err.toJSON().customError } : { message: err.customError };
      ctx.body.status = 0;
      if (ctx.status === 500) {
        logger.error('Error in processing request', err);
      }
      else {
        logger.warn('error is ', err);
      }
    }
  };
}
