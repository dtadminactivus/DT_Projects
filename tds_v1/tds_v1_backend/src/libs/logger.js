import tracer from 'tracer';

const tlogger = tracer.colorConsole({
  level      : 'all',
  format     : '{{timestamp}} <{{title}}> {{file}}:{{line}} {{message}}',
  stackIndex : 1,
});

const logger = {
  trace(...args) {
    tlogger.trace(...args);
  },
  debug(...args) {
    tlogger.debug(...args);
  },
  info(...args) {
    tlogger.info(...args);
  },
  warn(...args) {
    tlogger.warn(...args);
  },
  error(...args) {
    tlogger.error(...args);
  },
  database(query, timing) {
    tlogger.debug(query, `time: ${timing}ms`);
  },
};

/**
 * Log the promise if you dont want to await or something like that
 * @param {Promise<*>} promise
 * @param {Boolean} sentry send error to sentry
 * @param {Boolean} success log on success
 */
logger.logPromise = (promise, { sentry = false, success = false } = {}) => {
  promise
    .then(res => res && success && logger.debug(res))
    .catch(err => (sentry ? logger.error(err) : logger.warn(err)));
};

export default logger;
