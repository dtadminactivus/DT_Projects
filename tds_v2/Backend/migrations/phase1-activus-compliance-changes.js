/**
 * Phase 1 Migration - Activus Compliance Portal Changes
 * 
 * Changes:
 * 1. Add project activation fields (pending_activation, rejected status)
 * 2. Add activation_status and rejection_reason to projects
 * 3. Add bypass_l3 flag to tds_requests
 * 4. Add activation timestamps
 */

export async function up(queryInterface, Sequelize) {
  console.log('🔄 Starting Phase 1 Migration - Activus Compliance Changes...');

  // 1. Add project activation fields
  console.log('📝 Adding project activation fields...');
  
  const [projectColumns] = await queryInterface.sequelize.query(
    `SELECT column_name FROM information_schema.columns 
     WHERE table_schema='public' AND table_name='projects' AND column_name='activationStatus';`
  );

  if (!projectColumns || projectColumns.length === 0) {
    // Update project status enum to include pending_activation and rejected
    await queryInterface.sequelize.query(`
      ALTER TYPE "enum_projects_status" ADD VALUE IF NOT EXISTS 'pending_activation';
    `);
    await queryInterface.sequelize.query(`
      ALTER TYPE "enum_projects_status" ADD VALUE IF NOT EXISTS 'rejected';
    `);

    // Add activation fields
    await queryInterface.addColumn('projects', 'activationStatus', {
      type: Sequelize.ENUM('pending', 'approved', 'rejected'),
      allowNull: true,
      comment: 'Super Admin activation status'
    });

    await queryInterface.addColumn('projects', 'rejectionReason', {
      type: Sequelize.TEXT,
      allowNull: true,
      comment: 'Reason for project rejection'
    });

    await queryInterface.addColumn('projects', 'activatedBy', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      comment: 'Super Admin who activated the project'
    });

    await queryInterface.addColumn('projects', 'activatedAt', {
      type: Sequelize.DATE,
      allowNull: true,
      comment: 'Timestamp when project was activated'
    });

    console.log('✅ Project activation fields added');
  } else {
    console.log('✅ Project activation fields already exist');
  }

  // 2. Add bypass_l3 flag to tds_requests
  console.log('📝 Adding L3 bypass flag to TDS requests...');
  
  const [tdsColumns] = await queryInterface.sequelize.query(
    `SELECT column_name FROM information_schema.columns 
     WHERE table_schema='public' AND table_name='tds_requests' AND column_name='bypassL3';`
  );

  if (!tdsColumns || tdsColumns.length === 0) {
    await queryInterface.addColumn('tds_requests', 'bypassL3', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false,
      comment: 'If true, L3 approval is bypassed'
    });

    await queryInterface.addColumn('tds_requests', 'bypassL3SetBy', {
      type: Sequelize.UUID,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      },
      comment: 'User who set L3 bypass (typically L2/PM)'
    });

    await queryInterface.addColumn('tds_requests', 'bypassL3SetAt', {
      type: Sequelize.DATE,
      allowNull: true,
      comment: 'Timestamp when L3 bypass was set'
    });

    console.log('✅ L3 bypass fields added');
  } else {
    console.log('✅ L3 bypass fields already exist');
  }

  // 3. Update existing projects to pending_activation if they are draft
  console.log('📝 Updating existing draft projects to pending_activation...');
  await queryInterface.sequelize.query(`
    UPDATE projects 
    SET "activationStatus" = 'pending'
    WHERE status = 'draft' AND "activationStatus" IS NULL;
  `);

  console.log('✅ Phase 1 Migration completed successfully!');
}

export async function down(queryInterface) {
  console.log('🔄 Rolling back Phase 1 Migration...');

  // Remove TDS bypass fields
  await queryInterface.removeColumn('tds_requests', 'bypassL3SetAt');
  await queryInterface.removeColumn('tds_requests', 'bypassL3SetBy');
  await queryInterface.removeColumn('tds_requests', 'bypassL3');

  // Remove project activation fields
  await queryInterface.removeColumn('projects', 'activatedAt');
  await queryInterface.removeColumn('projects', 'activatedBy');
  await queryInterface.removeColumn('projects', 'rejectionReason');
  await queryInterface.removeColumn('projects', 'activationStatus');

  console.log('✅ Phase 1 Migration rolled back');
}
