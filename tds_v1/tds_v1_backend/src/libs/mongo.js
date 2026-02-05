import mongoose from 'mongoose';
import CONFIG from 'configs';
import logger from './logger';

const { mongo } = CONFIG.db;

mongoose.connection.on('connecting', () => {
  logger.debug(`connecting to ${mongo.db}`);
});

mongoose.connection.on('connected', () => {
  logger.debug(`connected to ${mongo.db}`);
});

mongoose.connection.on('error', error => {
  logger.error(`error in connection to ${mongo.db}`, error);
});

mongoose.connection.once('open', () => {
  logger.debug(`MongoDB connection opened to ${mongo.db}!`);
});

mongoose.connection.on('reconnected', () => {
  logger.debug(`MongoDB reconnected to ${mongo.db}!`);
});

mongoose.set('autoCreate', true);
mongoose.set('debug', process.env.MONGO_DB_DEBUG === 'true');

async function connect() {
  // const proto = CONFIG.env === 'development' ? 'mongodb://' : 'mongodb+srv://';
  const proto = 'mongodb+srv://';
  const url = `${proto}${mongo.host}`;
  await mongoose.connect(url, {
    // authSource : mongo.authSource,
    // user   : mongo.user,
    // pass   : mongo.pass,
    dbName: mongo.db,
  });
}

export function createObjectId() {
  return mongoose.Types.ObjectId();
}

export const { Schema, model } = mongoose;

const Mongo = {
  connect,
  createObjectId,
};

export default Mongo;
