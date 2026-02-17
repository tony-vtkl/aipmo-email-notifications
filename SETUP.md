# Setup Guide: AIPMO Email Notifications

## 🎯 Prerequisites

- Vercel account
- Resend account with verified domain  
- Linear workspace admin access
- Node.js 18+ (for local development)

## 📦 Step 1: Deploy to Vercel

### Option A: Deploy from Git (Recommended)

1. Push this repository to GitHub
2. Connect to Vercel dashboard
3. Import the repository
4. Vercel will auto-detect and deploy

### Option B: CLI Deploy

```bash
npm install -g vercel
cd aipmo-email-notifications
vercel --prod
```

Note your deployment URL (e.g., `https://aipmo-email-notifications.vercel.app`)

## 🔑 Step 2: Configure Resend API

### Create Resend Account

1. Go to [resend.com](https://resend.com)
2. Sign up for account
3. Add and verify your domain (e.g., `vtkl.com`)

### Generate API Key

1. Go to Resend Dashboard → API Keys
2. Create new API key
3. Copy the key (starts with `re_`)

### Set Environment Variables in Vercel

1. Go to Vercel project dashboard
2. Settings → Environment Variables
3. Add these variables:

```
RESEND_API_KEY = re_xxxxxxxxxxxxxxxxxxxxxxxx (your Resend API key)
FROM_EMAIL = aipmo@vtkl.com (your verified sender email)
```

4. Redeploy to apply environment changes

## 📡 Step 3: Configure Linear Webhook

### Access Linear Settings

1. Go to your Linear workspace
2. Settings → API → Webhooks
3. Click "Create webhook"

### Webhook Configuration

Fill in these details:

- **Name**: `AIPMO Email Notifications`
- **URL**: `https://your-vercel-url.vercel.app/api/linear-webhook`
- **Secret**: (leave blank or add custom secret for security)
- **Events**: Select "Issues" → "Issue updated"
- **Teams**: Select "VTK" (or your target team)

### Important State Configuration

The webhook listens for issues moving TO the "Done" state. Make sure your Linear team has the correct state ID:

**Expected Done State ID**: `2bae8cba-73ae-4542-9511-badd831b9540`

To verify your team's state IDs:
```bash
curl -X POST https://api.linear.app/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: lin_api_your-key-here" \
  -d '{"query":"{ workflowStates(filter: { team: { key: { eq: \"VTK\" } } }) { nodes { id name } } }"}'
```

If your Done state ID is different, update it in `api/linear-webhook.js`:
```javascript
const DONE_STATE_ID = 'your-actual-done-state-id';
```

## ✅ Step 4: Test the Integration

### Webhook Test

Use the included test script:
```bash
npm test https://your-vercel-url.vercel.app/api/linear-webhook
```

Expected output:
```
✅ Webhook endpoint accessible
✅ Email notification triggered  
✅ Email sent successfully (ID: xxx)
✅ Recipients: test@vtkl.com, pm@vtkl.com
```

### End-to-End Test

1. Create a test Linear issue in VTK team
2. Move it through states: Backlog → Todo → In Progress → Done
3. Check email delivery when moved to Done
4. Verify professional email formatting

## 🐛 Troubleshooting

### Webhook Not Triggering

**Check Linear Webhook Settings:**
```bash
curl -X POST https://api.linear.app/graphql \
  -H "Authorization: lin_api_your-key" \
  -d '{"query":"{ webhooks { nodes { id url enabled } } }"}'
```

**Verify webhook URL is accessible:**
```bash
curl -X POST https://your-vercel-url.vercel.app/api/linear-webhook \
  -H "Content-Type: application/json" \
  -d '{"test":true}'
```

### Email Not Sending

**Check Resend Domain Verification:**
- Go to Resend Dashboard → Domains
- Ensure domain status is "Verified"
- Check DNS records are correct

**Verify API Key:**
```bash
curl https://api.resend.com/emails \
  -H "Authorization: Bearer re_your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"from":"test@vtkl.com","to":["test@example.com"],"subject":"Test","text":"Test message"}'
```

### Function Errors

**Check Vercel Function Logs:**
1. Vercel Dashboard → Your Project
2. Functions tab → `api/linear-webhook`
3. View recent invocation logs

**Common Error Codes:**
- `500`: Check environment variables and API keys
- `405`: Wrong HTTP method (use POST)
- `CORS errors`: Verify Origin headers

## 🔒 Security Considerations

### Webhook Security (Optional)

Add webhook secret validation:

1. Generate a random secret key
2. Add to Linear webhook configuration
3. Add `WEBHOOK_SECRET` to Vercel environment variables
4. Validate in webhook handler:

```javascript
const crypto = require('crypto');

function validateWebhookSignature(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  );
}
```

### Rate Limiting

For high-volume teams, consider:
- Implementing request throttling
- Batching email notifications
- Using Vercel Pro for better limits

## 📊 Monitoring & Maintenance

### Health Checks

Set up monitoring:
- Vercel function analytics
- Resend delivery reports
- Linear webhook delivery logs

### Regular Maintenance

- Monitor Vercel function performance
- Review email delivery rates
- Update parsing logic for new issue formats
- Rotate API keys quarterly

## 🚀 Production Checklist

- [ ] Vercel deployment successful
- [ ] Environment variables configured
- [ ] Resend domain verified
- [ ] Linear webhook configured and enabled
- [ ] Test email sent successfully
- [ ] End-to-end Linear test completed
- [ ] Monitoring and alerts configured
- [ ] Team trained on email notifications

## Support Contacts

- **Technical Issues**: Check Vercel logs and Resend dashboard
- **Linear Configuration**: Linear workspace admin
- **Email Delivery**: Resend support or domain admin