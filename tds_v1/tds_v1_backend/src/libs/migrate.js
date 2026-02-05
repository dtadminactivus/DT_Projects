/* eslint-disable key-spacing */
import Umzug from "umzug";
import path from "path";
import Sequelize from "sequelize";
import sequelize from "./sequelize";
import logger from "./logger";

const migrator = new Umzug({
  migrations: {
    path: path.resolve(__dirname, "..", "migrations"),
    params: [
      sequelize.getQueryInterface(),
      Sequelize,
    ],
    pattern: /\.js$/,
  },
  storage: "sequelize",
  storageOptions: { sequelize },
  logging: logger.debug,
});

export default migrator;
