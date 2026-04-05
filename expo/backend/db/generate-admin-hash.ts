import bcrypt from 'bcryptjs';

async function generateHash() {
  const password = 'Employee@123';
  const hash = await bcrypt.hash(password, 12);
  console.log('Password:', password);
  console.log('Bcrypt Hash:', hash);
  console.log('\n-- Copy the SQL below:');
  console.log(`
-- Test Employee Users for Authentication Testing
-- Password for all test employees: Employee@123

-- Admin User (General Admin)
INSERT INTO users (id, employee_id, email, password_hash, name, phone, role, user_type, department, designation, is_active, two_factor_enabled)
VALUES 
('emp-001', 'EMP-2021-001', 'john.doe@aparna.com', '${hash}', 'John Doe', '+91-9876543210', 'employee', 'internal', 'IT', 'Software Engineer', TRUE, FALSE),
('emp-002', 'EMP-2021-002', 'jane.smith@aparna.com', '${hash}', 'Jane Smith', '+91-9876543211', 'employee', 'internal', 'HR', 'HR Specialist', TRUE, FALSE),
('emp-003', 'EMP-2021-003', 'mike.johnson@aparna.com', '${hash}', 'Mike Johnson', '+91-9876543212', 'employee', 'internal', 'Finance', 'Accountant', TRUE, FALSE),
('emp-004', 'EMP-2021-004', 'sarah.wilson@aparna.com', '${hash}', 'Sarah Wilson', '+91-9876543213', 'employee', 'internal', 'Marketing', 'Marketing Manager', TRUE, FALSE),
('emp-005', 'EMP-2021-005', 'david.brown@aparna.com', '${hash}', 'David Brown', '+91-9876543214', 'employee', 'internal', 'Operations', 'Operations Manager', TRUE, FALSE);
  `);
}

generateHash().catch(console.error);
