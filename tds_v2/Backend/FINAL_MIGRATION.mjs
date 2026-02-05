import pg from 'pg';
const { Client } = pg;

const client = new Client({
  host: process.env.DB_HOST || 'activus-tds-db.postgres.database.azure.com',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'tds_tool_db',
  user: process.env.DB_USER || 'tdsadmin',
  password: process.env.DB_PASSWORD || 'Admin@2024!Secure',
  ssl: { rejectUnauthorized: false }
});

async function migrate() {
  try {
    await client.connect();
    console.log('✅ Connected to database\n');

    // NOTIFICATIONS TABLE FIXES
    console.log('🔧 Fixing notifications table...');
    
    // Rename isRead to read
    await client.query(`ALTER TABLE notifications RENAME COLUMN "isRead" TO "read";`);
    console.log('  ✅ Renamed isRead → read');
    
    // Copy data from old columns to new ones if needed
    await client.query(`UPDATE notifications SET "entityType" = "relatedEntityType" WHERE "entityType" IS NULL;`);
    await client.query(`UPDATE notifications SET "entityId" = "relatedEntityId" WHERE "entityId" IS NULL;`);
    console.log('  ✅ Migrated relatedEntityType/Id → entityType/Id');
    
    // Add updatedAt if missing
    await client.query(`ALTER TABLE notifications ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP DEFAULT NOW();`);
    console.log('  ✅ Added updatedAt column');
    
    console.log('✅ Notifications table fixed\n');

    // AUDIT_LOGS TABLE FIXES
    console.log('🔧 Fixing audit_logs table...');
    
    // Rename changes to details
    await client.query(`ALTER TABLE audit_logs RENAME COLUMN "changes" TO "details";`);
    console.log('  ✅ Renamed changes → details');
    
    // Add userRole column
    await client.query(`ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS "userRole" VARCHAR(255);`);
    console.log('  ✅ Added userRole column');
    
    console.log('✅ Audit_logs table fixed\n');

    console.log('🎉 ALL MIGRATIONS COMPLETED SUCCESSFULLY!\n');

    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ MIGRATION ERROR:', error.message);
    console.error(error);
    await client.end();
    process.exit(1);
  }
}

migrate();
