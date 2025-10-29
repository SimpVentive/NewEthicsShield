import { connectMySQL } from './mysql-client';
import * as fs from 'fs';
import * as path from 'path';

interface MigrationResult {
  success: boolean;
  message: string;
  error?: any;
}

export async function runMigration(): Promise<MigrationResult> {
  try {
    console.log('[Migration] Starting MySQL database migration...');
    
    const mysql = await connectMySQL();
    
    const schemaPath = path.join(__dirname, 'mysql-schema.sql');
    console.log('[Migration] Reading schema from:', schemaPath);
    
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`Schema file not found at: ${schemaPath}`);
    }
    
    const schemaSQL = fs.readFileSync(schemaPath, 'utf-8');
    
    const statements = schemaSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    console.log(`[Migration] Executing ${statements.length} SQL statements...`);
    
    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i];
      try {
        await mysql.execute(stmt + ';');
        console.log(`[Migration] Statement ${i + 1}/${statements.length} executed successfully`);
      } catch (error: any) {
        if (error.code === 'ER_TABLE_EXISTS_ALREADY' || error.code === 'ER_DUP_KEYNAME') {
          console.log(`[Migration] Skipping already exists: ${error.message}`);
        } else {
          console.error(`[Migration] Error in statement ${i + 1}:`, error.message);
          throw error;
        }
      }
    }

    console.log('[Migration] Migration completed successfully!');
    
    await mysql.disconnect();
    
    return {
      success: true,
      message: 'Database migration completed successfully'
    };
  } catch (error: any) {
    console.error('[Migration] Migration failed:', error);
    return {
      success: false,
      message: 'Database migration failed',
      error: error.message || error
    };
  }
}

export async function seedDatabase(): Promise<MigrationResult> {
  try {
    console.log('[Seed] Starting database seeding...');
    
    const mysql = await connectMySQL();
    
    const org_id = mysql.generateUUID();
    
    await mysql.execute(
      `INSERT INTO organizations (id, name, registration_number, total_employees, aggrieved_women_count,
        head_office_address, district, state, district_officer_name, district_officer_contact,
        applicable_law, gst_number, cin_number, establishment_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE id=id`,
      [
        org_id,
        'Aparna Enterprises Ltd.',
        'REG/2020/12345',
        250,
        85,
        '123, HITEC City, Madhapur, Hyderabad - 500081',
        'Hyderabad',
        'Telangana',
        'Ms. Lakshmi Reddy',
        '+91-40-12345678',
        'ICC',
        '36AABCU9603R1ZM',
        'U72900TG2020PLC123456',
        '2020-01-15'
      ]
    );
    
    console.log('[Seed] Sample organization created');
    
    const testPassword = 'password123';
    const hashedPassword = await mysql.hashPassword(testPassword);
    
    const testUsers = [
      {
        id: mysql.generateUUID(),
        employee_id: 'EMP001',
        email: 'john.doe@aparna.com',
        name: 'John Doe',
        phone: '+919876543210',
        role: 'employee',
        user_type: 'internal',
        department: 'Engineering',
        designation: 'Software Engineer',
        two_factor_enabled: false
      },
      {
        id: mysql.generateUUID(),
        employee_id: 'EMP002',
        email: 'jane.smith@aparna.com',
        name: 'Jane Smith',
        phone: '+919876543211',
        role: 'employee',
        user_type: 'internal',
        department: 'Human Resources',
        designation: 'HR Manager',
        two_factor_enabled: true
      },
      {
        id: mysql.generateUUID(),
        employee_id: 'ADMIN001',
        email: 'admin@aparna.com',
        name: 'Admin User',
        phone: '+919876543212',
        role: 'admin',
        user_type: 'internal',
        department: 'Administration',
        designation: 'System Administrator',
        two_factor_enabled: false
      },
      {
        id: mysql.generateUUID(),
        employee_id: 'CEO001',
        email: 'ceo@aparna.com',
        name: 'CEO User',
        phone: '+919876543213',
        role: 'ceo',
        user_type: 'internal',
        department: 'Executive',
        designation: 'Chief Executive Officer',
        two_factor_enabled: false
      },
      {
        id: mysql.generateUUID(),
        employee_id: 'CHRO001',
        email: 'chro@aparna.com',
        name: 'CHRO User',
        phone: '+919876543214',
        role: 'chro',
        user_type: 'internal',
        department: 'Human Resources',
        designation: 'Chief Human Resources Officer',
        two_factor_enabled: false
      },
    ];
    
    for (const user of testUsers) {
      try {
        await mysql.execute(
          `INSERT INTO users (id, employee_id, email, password_hash, name, phone, role, user_type, 
           department, designation, is_active, two_factor_enabled)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE id=id`,
          [
            user.id,
            user.employee_id,
            user.email,
            hashedPassword,
            user.name,
            user.phone,
            user.role,
            user.user_type,
            user.department,
            user.designation,
            true,
            user.two_factor_enabled
          ]
        );
        console.log(`[Seed] Created test user: ${user.employee_id} (${user.email})`);
      } catch (error: any) {
        if (error.code === 'ER_DUP_ENTRY') {
          console.log(`[Seed] User ${user.employee_id} already exists, skipping...`);
        } else {
          throw error;
        }
      }
    }
    
    console.log('\n[Seed] ✅ Test credentials created:');
    console.log('[Seed] Employee Login:');
    console.log('[Seed]   Employee ID: EMP001 (or EMP002 for 2FA enabled)');
    console.log('[Seed]   Mobile: +919876543210 (or +919876543211)');
    console.log('[Seed]   Password: password123');
    console.log('[Seed] ');
    console.log('[Seed] Admin Login:');
    console.log('[Seed]   Employee ID: ADMIN001');
    console.log('[Seed]   Password: password123');
    console.log('[Seed] ');
    console.log('[Seed] CEO Login:');
    console.log('[Seed]   Employee ID: CEO001');
    console.log('[Seed]   Password: password123');
    console.log('[Seed] ');
    console.log('[Seed] CHRO Login:');
    console.log('[Seed]   Employee ID: CHRO001');
    console.log('[Seed]   Password: password123\n');
    
    await mysql.disconnect();
    
    return {
      success: true,
      message: 'Database seeding completed successfully'
    };
  } catch (error: any) {
    console.error('[Seed] Seeding failed:', error);
    return {
      success: false,
      message: 'Database seeding failed',
      error: error.message || error
    };
  }
}

export async function resetDatabase(): Promise<MigrationResult> {
  try {
    console.log('[Reset] Starting database reset...');
    
    const mysql = await connectMySQL();
    
    const tables = [
      'audit_logs',
      'evidence_files',
      'policy_displays',
      'awareness_programs',
      'annual_reports',
      'false_complaint_actions',
      'actions_taken',
      'interim_relief',
      'inquiries',
      'conciliation',
      'complaint_timeline',
      'complaints',
      'aggrieved_women',
      'icc_members',
      'icc_committees',
      'organizations',
      'users'
    ];
    
    await mysql.execute('SET FOREIGN_KEY_CHECKS = 0');
    
    for (const table of tables) {
      try {
        await mysql.execute(`DROP TABLE IF EXISTS ${table}`);
        console.log(`[Reset] Dropped table: ${table}`);
      } catch (error: any) {
        console.log(`[Reset] Could not drop table ${table}:`, error.message);
      }
    }
    
    await mysql.execute('SET FOREIGN_KEY_CHECKS = 1');
    
    await mysql.disconnect();
    
    console.log('[Reset] Database reset completed');
    
    return {
      success: true,
      message: 'Database reset completed successfully'
    };
  } catch (error: any) {
    console.error('[Reset] Reset failed:', error);
    return {
      success: false,
      message: 'Database reset failed',
      error: error.message || error
    };
  }
}

if (require.main === module) {
  const command = process.argv[2];
  
  (async () => {
    let result: MigrationResult;
    
    switch (command) {
      case 'migrate':
        result = await runMigration();
        break;
      case 'seed':
        result = await seedDatabase();
        break;
      case 'reset':
        result = await resetDatabase();
        break;
      case 'fresh':
        console.log('[Fresh] Running fresh migration (reset + migrate + seed)...');
        await resetDatabase();
        result = await runMigration();
        if (result.success) {
          result = await seedDatabase();
        }
        break;
      default:
        console.log('Usage: bun backend/db/migrate.ts [migrate|seed|reset|fresh]');
        console.log('  migrate - Run database migration');
        console.log('  seed    - Seed database with sample data');
        console.log('  reset   - Drop all tables');
        console.log('  fresh   - Reset, migrate, and seed');
        process.exit(1);
    }
    
    console.log('\n' + (result.success ? '✅' : '❌') + ' ' + result.message);
    if (result.error) {
      console.error('Error:', result.error);
    }
    process.exit(result.success ? 0 : 1);
  })();
}

export default { runMigration, seedDatabase, resetDatabase };
