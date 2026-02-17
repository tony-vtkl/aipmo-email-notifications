const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

// Done state ID from TOOLS.md
const DONE_STATE_ID = '2bae8cba-73ae-4542-9511-badd831b9540';

async function sendProjectCompletionEmail(issueData, retryCount = 0) {
  try {
    const { issue } = issueData;
    
    // Extract project details
    const projectTitle = issue.title;
    const projectUrl = issue.url;
    const completedAt = new Date().toISOString();
    const assignee = issue.assignee?.email || 'unassigned@vtkl.com';
    
    // Extract deliverables from description or comments
    const deliverables = extractDeliverables(issue.description || '');
    
    // Calculate time spent (if available from Linear time tracking)
    const timeSpent = calculateTimeSpent(issue);
    
    // Calculate budget used (estimated from time tracking)
    const budgetUsed = calculateBudgetUsed(timeSpent);
    
    const emailHtml = generateEmailTemplate({
      projectTitle,
      projectUrl,
      deliverables,
      timeSpent,
      budgetUsed,
      completedAt,
      assignee
    });
    
    const emailData = {
      from: process.env.FROM_EMAIL || 'aipmo@vtkl.com',
      to: [assignee, 'pm@vtkl.com'], // Send to assignee and PM
      subject: `Project Completed: ${projectTitle}`,
      html: emailHtml,
      tags: [
        { name: 'category', value: 'project-completion' },
        { name: 'issue-id', value: issue.identifier }
      ]
    };
    
    const result = await resend.emails.send(emailData);
    
    console.log('Email sent successfully:', {
      emailId: result.data?.id,
      issueId: issue.identifier,
      recipients: emailData.to
    });
    
    return {
      success: true,
      emailId: result.data?.id,
      recipients: emailData.to
    };
    
  } catch (error) {
    console.error('Failed to send email:', {
      error: error.message,
      issueId: issueData.issue?.identifier,
      retryCount
    });
    
    // Retry once if this is the first attempt
    if (retryCount === 0) {
      console.log('Retrying email send...');
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2s
      return sendProjectCompletionEmail(issueData, retryCount + 1);
    }
    
    throw new Error(`Email send failed after retry: ${error.message}`);
  }
}

function extractDeliverables(description) {
  // Look for deliverables section or bullet points
  const deliverablePatterns = [
    /deliverables?:?\s*\n((?:[-*]\s*.+\n?)*)/i,
    /completed?:?\s*\n((?:[-*]\s*.+\n?)*)/i,
    /tasks?:?\s*\n((?:[-*]\s*.+\n?)*)/i
  ];
  
  for (const pattern of deliverablePatterns) {
    const match = description.match(pattern);
    if (match && match[1]) {
      return match[1]
        .split('\n')
        .filter(line => line.trim())
        .map(line => line.replace(/^[-*]\s*/, '').trim())
        .filter(Boolean);
    }
  }
  
  // Fallback: return first few lines as deliverables
  const lines = description.split('\n').filter(line => line.trim());
  return lines.slice(0, 3).map(line => line.trim());
}

function calculateTimeSpent(issue) {
  // Linear time tracking data might be in different fields
  // This is a simplified version - actual implementation would query Linear API
  return issue.estimate || 'Not tracked';
}

function calculateBudgetUsed(timeSpent) {
  // Simple calculation: assume $50/hour rate
  if (typeof timeSpent === 'number') {
    return `$${(timeSpent * 50).toFixed(2)}`;
  }
  return 'Not calculated';
}

function generateEmailTemplate({ projectTitle, projectUrl, deliverables, timeSpent, budgetUsed, completedAt, assignee }) {
  const deliverablesList = Array.isArray(deliverables) 
    ? deliverables.map(d => `<li>${d}</li>`).join('')
    : '<li>Project completed as specified</li>';
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background-color: #f8fafc; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; }
        .header h1 { color: white; margin: 0; font-size: 24px; font-weight: 600; }
        .content { padding: 30px; }
        .project-info { background: #f8fafc; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
        .project-info h2 { color: #1e293b; margin: 0 0 15px 0; font-size: 20px; }
        .project-url { display: inline-block; background: #3b82f6; color: white; padding: 8px 16px; border-radius: 6px; text-decoration: none; font-weight: 500; margin-top: 10px; }
        .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
        .stat-card { background: #fefefe; border: 2px solid #e2e8f0; border-radius: 8px; padding: 15px; text-align: center; }
        .stat-value { font-size: 24px; font-weight: bold; color: #1e293b; margin-bottom: 5px; }
        .stat-label { color: #64748b; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; }
        .deliverables h3 { color: #1e293b; margin-bottom: 15px; }
        .deliverables ul { margin: 0; padding-left: 20px; }
        .deliverables li { color: #475569; line-height: 1.6; margin-bottom: 8px; }
        .footer { background: #f1f5f9; padding: 20px; text-align: center; color: #64748b; font-size: 14px; }
        .success-badge { background: #10b981; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; margin-left: 10px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Project Completed!</h1>
        </div>
        
        <div class="content">
          <div class="project-info">
            <h2>${projectTitle} <span class="success-badge">Done</span></h2>
            <p><strong>Completed by:</strong> ${assignee}</p>
            <p><strong>Completed at:</strong> ${new Date(completedAt).toLocaleString()}</p>
            <a href="${projectUrl}" class="project-url">View in Linear →</a>
          </div>
          
          <div class="stats">
            <div class="stat-card">
              <div class="stat-value">${timeSpent}</div>
              <div class="stat-label">Time Spent</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${budgetUsed}</div>
              <div class="stat-label">Budget Used</div>
            </div>
          </div>
          
          <div class="deliverables">
            <h3>📋 Deliverables Completed</h3>
            <ul>${deliverablesList}</ul>
          </div>
        </div>
        
        <div class="footer">
          <p>This is an automated notification from the AIPMO system.<br>
          For questions, contact the project manager.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

module.exports = async (req, res) => {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    const payload = req.body;
    
    // Log the incoming webhook for debugging
    console.log('Received Linear webhook:', {
      action: payload.action,
      type: payload.type,
      issueId: payload.data?.id
    });
    
    // Check if this is an issue state change to Done
    if (payload.action !== 'update' || payload.type !== 'Issue') {
      console.log('Ignoring non-issue update webhook');
      return res.status(200).json({ message: 'Webhook received but ignored (not issue update)' });
    }
    
    const issue = payload.data;
    const updatedFrom = payload.updatedFrom;
    
    // Check if state changed to Done
    if (issue.state?.id !== DONE_STATE_ID) {
      console.log('Issue not moved to Done state, ignoring');
      return res.status(200).json({ message: 'Issue not in Done state' });
    }
    
    // Check if state actually changed (not just an update)
    if (!updatedFrom?.state?.id || updatedFrom.state.id === DONE_STATE_ID) {
      console.log('State did not change to Done, ignoring');
      return res.status(200).json({ message: 'State did not change to Done' });
    }
    
    console.log(`Issue ${issue.identifier} moved to Done - sending notification email`);
    
    // Send the completion email
    const emailResult = await sendProjectCompletionEmail(payload);
    
    return res.status(200).json({
      message: 'Project completion email sent successfully',
      issueId: issue.identifier,
      emailId: emailResult.emailId,
      recipients: emailResult.recipients
    });
    
  } catch (error) {
    console.error('Webhook processing error:', error);
    
    return res.status(500).json({
      error: 'Failed to process webhook',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
};