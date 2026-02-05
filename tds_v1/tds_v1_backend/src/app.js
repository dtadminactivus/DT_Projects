import koa from 'koa';
import koaBody from 'koa-body';
import { userAgent } from 'koa-useragent';
import logger from 'libs/logger';
import NotFoundHandler from 'middleware/notFound';
import Options from 'middleware/options';
import ErrorHandler from 'middleware/errorHandler';
import Cors from './middleware/cors';
import appRouter from './router';

const app = new koa();
app.use(Cors());
app.use(koaBody());
app.use(Options());
app.use(userAgent);
app.use(ErrorHandler());
app.use(appRouter.routes());
app.use(NotFoundHandler());

app.on('error', (err, ctx) => {
  logger.error(ctx);
  logger.error(err);
});

export default app;

