import CONFIG from 'configs';
import logger from 'libs/logger';
// import { WorkerUtils } from 'libs/worker';
import app from 'app';
import __init__ from '__init__';

// import { startCrons } from "crons";

async function startServer() {
  try {
    app.listen(CONFIG.port, CONFIG.host, err => {
      err
        ? logger.error('Failed to start Koa API Server')
        : logger.info(
          `Api is running: [NODE_ENV:${CONFIG.env}], [HOST:${CONFIG.host}], [PORT:${CONFIG.port}]`,
        );
    });
  }

  catch (error) {
    logger.error('Failed to initialize Api', error.stack);
    process.exit(1);
  }
}

async function run() {
  await __init__();
  // const type = process.env.POD_TYPE || 'server';
  // switch (type) {
  //   default:
  //     WorkerUtils.runInBackground(startServer());
  startServer();
  // startCrons();
  // }
}

logger.logPromise(run());

process.on('uncaughtExceptionsss', ex => {
  logger.error('Uncaught Exception:', ex);
});

process.on('unhandledRejection', rej => {
  logger.error('unhandled Rejection:', rej);
});
