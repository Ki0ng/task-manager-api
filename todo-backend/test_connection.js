const http = require('http');

async function testConnection() {
  console.log('=== TESTING BACKEND CONNECTION ===');
  
  // Test basic API connection
  console.log('1. Testing basic API endpoint...');
  await makeRequest('GET', '/api/v1/test');
  
  // Test reminders endpoint
  console.log('\n2. Testing reminders endpoint...');
  await makeRequest('GET', '/api/v1/reminders');
  
  // Test notifications endpoint
  console.log('\n3. Testing notifications endpoint...');
  await makeRequest('GET', '/api/v1/notifications');
  
  console.log('=== CONNECTION TEST COMPLETED ===');
}

function makeRequest(method, path) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log(`   Status: ${res.statusCode}`);
        try {
          const jsonData = JSON.parse(data);
          console.log('   Response:', jsonData);
        } catch (e) {
          console.log('   Response:', data);
        }
        resolve();
      });
    });

    req.on('error', (error) => {
      console.error('   Error:', error.message);
      if (error.code === 'ECONNREFUSED') {
        console.error('   Backend server is not running on port 5000');
      }
      resolve();
    });

    req.end();
  });
}

testConnection();
