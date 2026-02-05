import { QueryInterface } from 'sequelize';

export async function up(queryInterface) {
  // Fix corrupted admin user name
  await queryInterface.sequelize.query(
    `UPDATE users SET name = 'DT Super Admin' WHERE "isSuperAdmin" = true;`
  );
  console.log('✅ Admin user name fixed successfully');
}

export async function down(queryInterface) {
  // Rollback not needed for data fix
  console.log('⚠️ This migration cannot be rolled back');
}
