import { Sequelize } from 'sequelize';
import CONFIG from 'configs';
import logger from './logger';

const sequelize = new Sequelize({
  host     : CONFIG.db.mysql.host,
  port     : CONFIG.db.mysql.port,
  username : CONFIG.db.mysql.user,
  password : CONFIG.db.mysql.pass,
  database : CONFIG.db.mysql.db,

  dialect: 'mysql',

  pool: {
    max     : 5,
    min     : 1,
    acquire : 30000,
    idle    : 10000,
  },

  logging   : CONFIG.env === 'production' ? false : logger.database,
  sync      : true,
  benchmark : true,

  define: {
    defaultScope: {
      attributes: {
        exclude: ['createdAt', 'updatedAt', 'deletedAt'],
      },
    },
    charset : 'utf8mb4',
    collate : 'utf8mb4_general_ci',
  },
});
export default sequelize;
