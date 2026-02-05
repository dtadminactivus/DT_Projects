export async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn('tds_requests', 'requirements_file_name', {
    type: Sequelize.STRING(255),
    allowNull: true,
    comment: 'Original uploaded requirements file name'
  });

  await queryInterface.addColumn('tds_requests', 'requirements_file_url', {
    type: Sequelize.STRING(1000),
    allowNull: true,
    comment: 'Azure Blob Storage URL for requirements file'
  });

  await queryInterface.addColumn('tds_requests', 'requirements_file_type', {
    type: Sequelize.STRING(50),
    allowNull: true,
    comment: 'MIME type of requirements file'
  });

  await queryInterface.addColumn('tds_requests', 'requirements_file_size', {
    type: Sequelize.INTEGER,
    allowNull: true,
    comment: 'File size in bytes'
  });

  await queryInterface.addColumn('tds_requests', 'requirements_file_path', {
    type: Sequelize.STRING(500),
    allowNull: true,
    comment: 'Azure Blob Storage path'
  });

  console.log('✅ Added requirements file fields to tds_requests table');
}

export async function down(queryInterface) {
  await queryInterface.removeColumn('tds_requests', 'requirements_file_name');
  await queryInterface.removeColumn('tds_requests', 'requirements_file_url');
  await queryInterface.removeColumn('tds_requests', 'requirements_file_type');
  await queryInterface.removeColumn('tds_requests', 'requirements_file_size');
  await queryInterface.removeColumn('tds_requests', 'requirements_file_path');

  console.log('✅ Removed requirements file fields from tds_requests table');
}
