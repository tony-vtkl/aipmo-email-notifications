#!/usr/bin/env node

// Test script for AIPMO Email Notifications webhook
// Usage: npm test OR node test/webhook-test.js [url]

const https = require('https');
const http = require('http');

const testPayload = {
  action: "update",
  type: "Issue", 
  data: {
    id: "7ce2d18f-377c-4901-9cf2-a5cd7238a0ff",
    identifier: "VTK-48",
    title: "AIPMO Email Notifications - Test Project",
    description: "## Project Summary\nTest email notification system for AIPMO pipeline.\n\n## Deliverables:\n- ✅ Vercel serverless function created\n- ✅ Email template with professional formatting\n- ✅ Resend API integration configured\n- ✅ Linear webhook setup documented\n- ✅ Error handling and retry logic implemented\n- ✅ Setup documentation completed\n\n## Time Spent\nEstimated: 3 hours",
    url: "https://linear.app/vtkl/issue/VTK-48/aipmo-email-notifications",
    state: {
      id: "2bae8cba-73ae-4542-9511-badd831b9540", // Done state ID
      name: "Done"
    },
    assignee: {
      email: "test@vtkl.com",
      name: "Test User"
    },
    estimate: 3
  },
  updatedFrom: {
    state: {
      id: "ea758352-a498-4d10-af31-29e6b872c8ee", // In Progress state ID
      name: "In Progress"  
    }
  },
  createdAt: new Date().toISOString()
};

function makeRequest(url, payload) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const client = isHttps ? https : http;
    
    const postData = JSON.stringify(payload);
    
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
        'User-Agent': 'AIPMO-Test-Client/1.0'
      }
    };
    
    const req = client.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: data
        });
      });
    });
    
    req.on('error', (err) => {
      reject(err);
    });
    
    req.write(postData);
    req.end();
  });
}

async function runTest() {
  // Get URL from command line args or default to localhost
  const targetUrl = process.argv[2] || 'http://localhost:3000/api/linear-webhook';
  
  console.log('🧪 AIPMO Email Notifications - Webhook Test');
  console.log('='.repeat(50));
  console.log(`Target URL: ${targetUrl}`);
  console.log(`Test Issue: ${testPayload.data.identifier}`);
  console.log(`State Change: ${testPayload.updatedFrom.state.name} → ${testPayload.data.state.name}`);
  console.log('');
  
  try {
    console.log('📤 Sending webhook payload...');
    
    const response = await makeRequest(targetUrl, testPayload);
    
    console.log(`📥 Response Status: ${response.status}`);
    console.log('📄 Response Headers:');
    Object.entries(response.headers).forEach(([key, value]) => {
      console.log(`   ${key}: ${value}`);
    });
    
    console.log('📋 Response Body:');
    try {
      const parsed = JSON.parse(response.body);
      console.log(JSON.stringify(parsed, null, 2));
    } catch (e) {
      console.log(response.body);
    }
    
    // Evaluate test results
    console.log('');
    console.log('🔍 Test Results:');
    
    if (response.status === 200) {
      console.log('✅ Webhook endpoint accessible');
      
      try {
        const result = JSON.parse(response.body);
        if (result.message && result.message.includes('email sent')) {
          console.log('✅ Email notification triggered');
        } else if (result.message) {
          console.log(`⚠️  Webhook processed but: ${result.message}`);
        }
        
        if (result.emailId) {
          console.log(`✅ Email sent successfully (ID: ${result.emailId})`);
        }
        
        if (result.recipients) {
          console.log(`✅ Recipients: ${result.recipients.join(', ')}`);
        }
      } catch (e) {
        console.log('⚠️  Non-JSON response (might be HTML error page)');
      }
    } else if (response.status === 405) {
      console.log('❌ Method not allowed - check HTTP method');
    } else if (response.status === 500) {
      console.log('❌ Server error - check logs');
    } else {
      console.log(`❌ Unexpected status: ${response.status}`);
    }
    
  } catch (error) {
    console.log('❌ Test failed with error:');
    console.error(error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('');
      console.log('💡 Connection refused. Make sure:');
      console.log('   - For local testing: run `vercel dev` first');
      console.log('   - For production: check the deployed URL');
    }
  }
  
  console.log('');
  console.log('📚 Next Steps:');
  console.log('1. Check Vercel function logs for detailed execution info');
  console.log('2. Verify Resend API key and domain configuration');
  console.log('3. Test with real Linear webhook if successful');
  console.log('4. Monitor email delivery in Resend dashboard');
}

// Run the test
if (require.main === module) {
  runTest().catch(console.error);
}

module.exports = { runTest, testPayload };