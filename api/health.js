// Health check endpoint for monitoring
// GET /api/health - returns system status and configuration check

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    const timestamp = new Date().toISOString();
    
    // Check required environment variables
    const requiredEnvVars = ['RESEND_API_KEY', 'FROM_EMAIL'];
    const envStatus = {};
    let allEnvPresent = true;
    
    requiredEnvVars.forEach(envVar => {
      const isPresent = !!process.env[envVar];
      envStatus[envVar] = isPresent ? 'configured' : 'missing';
      if (!isPresent) allEnvPresent = false;
    });
    
    // Basic Resend API connectivity check (without sending email)
    let resendStatus = 'unknown';
    if (process.env.RESEND_API_KEY) {
      try {
        const { Resend } = require('resend');
        const resend = new Resend(process.env.RESEND_API_KEY);
        // This is a lightweight check - just instantiate the client
        resendStatus = 'initialized';
      } catch (error) {
        resendStatus = `error: ${error.message}`;
      }
    } else {
      resendStatus = 'no api key';
    }
    
    const healthStatus = {
      status: allEnvPresent ? 'healthy' : 'degraded',
      timestamp,
      version: '1.0.0',
      service: 'AIPMO Email Notifications',
      environment: {
        runtime: 'Node.js',
        platform: 'Vercel'
      },
      configuration: {
        envVars: envStatus,
        resend: resendStatus
      },
      endpoints: {
        webhook: '/api/linear-webhook (POST)',
        health: '/api/health (GET)',
        test: 'npm test'
      },
      integration: {
        linear: {
          targetStateId: '2bae8cba-73ae-4542-9511-badd831b9540',
          webhook: 'external configuration required'
        },
        email: {
          provider: 'Resend',
          from: process.env.FROM_EMAIL || 'not configured'
        }
      }
    };
    
    // Return appropriate status code
    const statusCode = allEnvPresent ? 200 : 503;
    
    return res.status(statusCode).json(healthStatus);
    
  } catch (error) {
    console.error('Health check error:', error);
    
    return res.status(500).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error.message
    });
  }
};