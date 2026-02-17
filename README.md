# AIPMO Email Notifications

Automated email notification system for AIPMO project completions. When a Linear issue moves to "Done" state, this system sends a professional summary email to stakeholders.

## 🚀 Quick Setup

### 1. Deploy to Vercel

```bash
# Clone and deploy
git clone https://github.com/tony-vtkl/aipmo-email-notifications
cd aipmo-email-notifications
vercel --prod
```

### 2. Configure Environment Variables

In your Vercel dashboard, add these environment variables:

```
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxx
FROM_EMAIL=aipmo@vtkl.com
```

### 3. Set up Linear Webhook

1. Go to Linear Settings → API → Webhooks
2. Create new webhook with:
   - **URL**: `https://your-vercel-url.vercel.app/api/linear-webhook`
   - **Events**: `Issues` (select "Issue updated")
   - **Team**: VTK (or your target team)

## 📧 Email Features

- **Professional formatting** with project details
- **Automatic data extraction** from Linear issues
- **Time and budget tracking** (when available)
- **Deliverables summary** parsed from issue description
- **Error handling** with automatic retry
- **Multi-recipient** (assignee + PM)

## 🔧 Configuration

### Resend Setup

1. Create account at [resend.com](https://resend.com)
2. Add your domain and verify DNS records
3. Generate API key from dashboard
4. Add key to Vercel environment variables

### Email Recipients

Default recipients:
- Issue assignee (if email available)
- Project manager (`pm@vtkl.com`)

To customize recipients, modify the `emailData.to` array in `api/linear-webhook.js`.

### Deliverables Parsing

The system extracts deliverables from issue descriptions by looking for:
- `Deliverables:` sections
- `Completed:` sections  
- `Tasks:` sections
- Bullet point lists (`-` or `*`)

Example issue description format:
```markdown
## Project Summary
This project implements...

## Deliverables:
- ✅ API endpoint created
- ✅ Database schema updated
- ✅ Tests written and passing
- ✅ Documentation completed

## Time Spent
Estimated: 3 hours
```

## 🐛 Debugging & Monitoring

### Vercel Function Logs

View logs in Vercel dashboard:
1. Go to your project dashboard
2. Click "Functions" tab
3. Select `api/linear-webhook` function
4. View real-time logs

### Test the Webhook

Use the included test script:
```bash
npm test
```

Or manually trigger with curl:
```bash
curl -X POST https://your-vercel-url.vercel.app/api/linear-webhook \
  -H "Content-Type: application/json" \
  -d '{"action":"update","type":"Issue","data":{"id":"test","identifier":"VTK-123","title":"Test Project","url":"https://linear.app/test","state":{"id":"2bae8cba-73ae-4542-9511-badd831b9540"},"assignee":{"email":"test@vtkl.com"},"description":"## Deliverables:\n- Test deliverable"},"updatedFrom":{"state":{"id":"different-state-id"}}}'
```

### Common Issues

1. **Webhook not triggering**: Check Linear webhook URL and events configuration
2. **Email not sending**: Verify Resend API key and domain verification
3. **Missing data**: Check Linear issue format and parsing logic
4. **CORS errors**: Function includes CORS headers for browser testing

### Monitoring

The function logs all important events:
- Webhook receipts
- Email send attempts
- Errors and retries
- Processing decisions

Monitor these logs in Vercel dashboard for system health.

## 📝 Maintenance

### Adding New Email Templates

1. Modify `generateEmailTemplate()` function in `api/linear-webhook.js`
2. Test with curl or test script
3. Deploy changes

### Updating Parsing Logic

1. Modify `extractDeliverables()` function for new formats
2. Test with various issue descriptions
3. Deploy and monitor

### Performance Optimization

- Current function handles single webhook per invocation
- For high volume, consider batching or queuing
- Monitor Vercel function execution time limits

## 🔒 Security

- Webhook endpoint validates Linear payload structure
- Environment variables secured in Vercel
- No sensitive data logged
- CORS headers allow controlled access

## 📊 Analytics

Email delivery is tracked via:
- Vercel function logs
- Resend dashboard analytics
- Linear issue activity feed

## Support

For issues or questions:
1. Check Vercel function logs
2. Review Linear webhook configuration  
3. Verify Resend API status
4. Contact VTK team