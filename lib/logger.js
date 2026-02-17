// Enhanced logging utility for better monitoring and debugging

function createLogger(service = 'AIPMO') {
  
  function formatLog(level, message, metadata = {}) {
    return {
      timestamp: new Date().toISOString(),
      level: level.toUpperCase(),
      service,
      message,
      ...metadata
    };
  }
  
  function info(message, metadata) {
    const logData = formatLog('info', message, metadata);
    console.log(JSON.stringify(logData));
    return logData;
  }
  
  function error(message, metadata) {
    const logData = formatLog('error', message, metadata);
    console.error(JSON.stringify(logData));
    return logData;
  }
  
  function warn(message, metadata) {
    const logData = formatLog('warn', message, metadata);
    console.warn(JSON.stringify(logData));
    return logData;
  }
  
  function debug(message, metadata) {
    const logData = formatLog('debug', message, metadata);
    console.log(JSON.stringify(logData));
    return logData;
  }
  
  // Webhook-specific logging
  function webhookReceived(payload) {
    return info('Webhook received', {
      action: payload.action,
      type: payload.type,
      issueId: payload.data?.id,
      issueIdentifier: payload.data?.identifier,
      stateFrom: payload.updatedFrom?.state?.name,
      stateTo: payload.data?.state?.name
    });
  }
  
  function emailSent(result, issueData) {
    return info('Email sent successfully', {
      emailId: result.emailId,
      recipients: result.recipients,
      issueId: issueData.issue?.identifier,
      issueTitle: issueData.issue?.title
    });
  }
  
  function emailFailed(error, issueData, retryCount = 0) {
    return this.error('Email send failed', {
      error: error.message,
      issueId: issueData.issue?.identifier,
      issueTitle: issueData.issue?.title,
      retryCount,
      willRetry: retryCount === 0
    });
  }
  
  return {
    info,
    error,
    warn,
    debug,
    webhookReceived,
    emailSent,
    emailFailed
  };
}

module.exports = { createLogger };