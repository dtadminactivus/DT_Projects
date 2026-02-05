import sequelize from '../config.js';

export async function up() {
  const queryInterface = sequelize.getQueryInterface();
  
  console.log('🔧 Adding new project fields for TDS008 and TDS009...');
  
  try {
    // Add function field
    await queryInterface.addColumn('projects', 'function', {
      type: sequelize.Sequelize.ENUM(
        'Industrial Land Division',
        'A&E Division',
        'PMC Division',
        'D&B Division',
        'Equipment Division',
        'OEM Master Franchise Division',
        'Co-Packing Division'
      ),
      allowNull: true
    });
    console.log('✅ Added function field');

    // Add industryType field
    await queryInterface.addColumn('projects', 'industryType', {
      type: sequelize.Sequelize.ENUM(
        'Beverages',
        'Active Pharmaceutical Ingredients API',
        'Formulations',
        'Generics',
        'Neutraceutical'
      ),
      allowNull: true
    });
    console.log('✅ Added industryType field');

    // Add beverageType (for subcategory)
    await queryInterface.addColumn('projects', 'beverageType', {
      type: sequelize.Sequelize.ENUM('Alcoholic', 'Non-Alcoholic'),
      allowNull: true
    });
    console.log('✅ Added beverageType field');

    // Add functionalDomain (FD01 modules for beverages)
    await queryInterface.addColumn('projects', 'functionalDomain', {
      type: sequelize.Sequelize.JSONB,
      allowNull: true,
      comment: 'Array of functional domains like Line Engineering, Process, Civil, etc.'
    });
    console.log('✅ Added functionalDomain field');

    console.log('🎉 Project fields migration completed!');
  } catch (error) {
    console.error('❌ Migration error:', error.message);
    throw error;
  }
}

export async function down() {
  const queryInterface = sequelize.getQueryInterface();
  
  await queryInterface.removeColumn('projects', 'function');
  await queryInterface.removeColumn('projects', 'industryType');
  await queryInterface.removeColumn('projects', 'beverageType');
  await queryInterface.removeColumn('projects', 'functionalDomain');
}
