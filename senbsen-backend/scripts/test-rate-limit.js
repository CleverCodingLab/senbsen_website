// Test script to demonstrate login rate limiting
const fetch = require('node-fetch');

async function testRateLimit() {
  console.log('Testing login rate limiting...\n');

  // Make 6 login attempts (limit is 5)
  for (let i = 1; i <= 6; i++) {
    try {
      console.log(`Attempt ${i}:`);
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'wrongpassword'
        })
      });

      const data = await response.json();
      console.log(`  Status: ${response.status}`);
      console.log(`  Message: ${data.error || data.message}`);

      // Check rate limit headers
      const remaining = response.headers.get('x-ratelimit-remaining');
      const resetTime = response.headers.get('x-ratelimit-reset');

      if (remaining !== null) {
        console.log(`  Attempts remaining: ${remaining}`);
      }

      if (resetTime) {
        const resetDate = new Date(parseInt(resetTime) * 1000);
        console.log(`  Reset time: ${resetDate.toLocaleTimeString()}`);
      }

      console.log('');

      // Wait 1 second between requests
      await new Promise(resolve => setTimeout(resolve, 1000));

    } catch (error) {
      console.error(`  Error: ${error.message}\n`);
    }
  }
}

testRateLimit();