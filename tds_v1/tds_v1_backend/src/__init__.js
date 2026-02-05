import dnsCache from 'dnscache';
import logger from 'libs/logger';
import 'mongoModels';
import Mongo from 'libs/mongo';

function enableDnsCache() {
  logger.debug('Enabling DNS cache');
  dnsCache({
    enabled   : true,
    ttl       : 300,
    cachesize : 1000,
  });
}

export default async function __init__() {
  logger.info('Running initializationss...');
  enableDnsCache();

  logger.debug('Mongo Connection in progress...');
  await Mongo.connect();
  logger.debug('Mongo Connection has been established successfully!');

  logger.info('Initialized successfully!!');
}
