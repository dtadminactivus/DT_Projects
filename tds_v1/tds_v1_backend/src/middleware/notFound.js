import logger from 'libs/logger';

export default function NotFoundHandler() {
  return ctx => {
    if (ctx.status === 404) {
      const msg = `${ctx.method} ${ctx.path}`;
      logger.warn(`Not Found: ${msg}`);

      ctx.status = 404;
      ctx.body = `No endpoint matched your request: ${msg}`;
    }
  };
}
