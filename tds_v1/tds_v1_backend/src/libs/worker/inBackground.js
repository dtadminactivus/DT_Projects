import logger from "../logger";

export function runInBackground(promise, { success = true } = {}) {
  logger.logPromise(promise, { success });
}

