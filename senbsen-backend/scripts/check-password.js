// Quick password verification script
const bcrypt = require('bcryptjs');

const hash = '$2a$12$aA5gTolyKOc.tzfbJZlk6eot58qrOZXAGi7zjsJhMSgu9/v.WEWAi';
const testPassword = process.argv[2] || 'admin123';

bcrypt.compare(testPassword, hash).then(match => {
  console.log(`Password "${testPassword}": ${match ? '✅ CORRECT!' : '❌ Wrong password'}`);
  if (!match && !process.argv[2]) {
    console.log('\n💡 Try: node scripts/check-password.js yourpassword');
  }
});