import { QueryInterface, DataTypes } from 'sequelize';

export async function up(queryInterface) {
  await queryInterface.addColumn('users', 'role', {
    type: DataTypes.ENUM('CLIENT', 'CONTRACTOR', 'ADMIN'),
    allowNull: true,
    comment: 'Global role: CLIENT, CONTRACTOR, or ADMIN'
  });
}

export async function down(queryInterface) {
  await queryInterface.removeColumn('users', 'role');
}
