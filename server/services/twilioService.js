import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const whatsAppFrom = process.env.TWILIO_WHATSAPP_NUMBER;
const contentSid = process.env.TWILIO_CONTENT_SID;

let client = null;
if (accountSid && authToken) {
  client = twilio(accountSid, authToken);
  console.log('✓ Twilio client initialized');
} else {
  console.warn('⚠ Twilio credentials not found. WhatsApp sending will be simulated.');
}

const ensureWhatsAppConfig = () => {
  if (!whatsAppFrom) {
    throw new Error('TWILIO_WHATSAPP_NUMBER is not configured');
  }
  if (!contentSid) {
    throw new Error('TWILIO_CONTENT_SID is not configured');
  }
};

export const sendWhatsAppTemplate = async (toNumber, contentVariables = {}) => {
  const to = `whatsapp:${toNumber}`;
  const from = whatsAppFrom;

  console.log('📡 Twilio WhatsApp template request:', {
    to,
    from,
    contentSid,
    contentVariables,
  });

  if (!client) {
    console.log('💬 [SIMULATED WHATSAPP TEMPLATE]');
    console.log(`  To: ${to}`);
    console.log(`  From: ${from}`);
    console.log(`  ContentSid: ${contentSid}`);
    console.log(`  ContentVariables: ${JSON.stringify(contentVariables)}`);
    return {
      success: true,
      simulated: true,
      status: 'sent',
      sid: 'SIMULATED_WHATSAPP_SID',
      to,
      from,
      contentSid,
      contentVariables,
    };
  }

  ensureWhatsAppConfig();

  try {
    const result = await client.messages.create({
      from,
      to,
      contentSid,
      contentVariables: JSON.stringify(contentVariables),
    });

    console.log('✓ Twilio WhatsApp template response:', {
      status: result.status,
      sid: result.sid,
      to: result.to,
      from: result.from,
    });
    return {
      success: true,
      simulated: false,
      status: result.status,
      sid: result.sid,
      result,
    };
  } catch (error) {
    console.error('✗ Twilio WhatsApp template error:', {
      code: error.code,
      message: error.message,
      status: error.status,
      moreInfo: error.moreInfo,
      to,
      from,
      contentSid,
    });
    throw error;
  }
};

export const sendWhatsAppText = async (toNumber, message) => {
  const to = `whatsapp:${toNumber}`;
  const from = whatsAppFrom;

  console.log('📡 Twilio WhatsApp text request:', {
    to,
    from,
    body: message,
  });

  if (!client) {
    console.log('💬 [SIMULATED WHATSAPP TEXT]');
    console.log(`  To: ${to}`);
    console.log(`  From: ${from}`);
    console.log(`  Body: ${message}`);
    return {
      success: true,
      simulated: true,
      status: 'sent',
      sid: 'SIMULATED_WHATSAPP_TEXT_SID',
      to,
      from,
      message,
    };
  }

  if (!from) {
    throw new Error('TWILIO_WHATSAPP_NUMBER is not configured');
  }

  try {
    const result = await client.messages.create({
      from,
      to,
      body: message,
    });

    console.log('✓ Twilio WhatsApp text response:', {
      status: result.status,
      sid: result.sid,
      to: result.to,
      from: result.from,
    });
    return {
      success: true,
      simulated: false,
      status: result.status,
      sid: result.sid,
      result,
    };
  } catch (error) {
    console.error('✗ Twilio WhatsApp text error:', {
      code: error.code,
      message: error.message,
      status: error.status,
      moreInfo: error.moreInfo,
      to,
      from,
    });
    throw error;
  }
};

export const sendSMS = async (phoneNumber, message) => {
  console.log('📡 Twilio SMS request:', {
    to: phoneNumber,
    from: process.env.TWILIO_PHONE_NUMBER,
    body: message,
  });

  if (!client) {
    console.log('📱 [SIMULATED SMS]');
    console.log(`  To: ${phoneNumber}`);
    console.log(`  Body: ${message}`);
    return {
      success: true,
      simulated: true,
      status: 'sent',
      sid: 'SIMULATED_SMS_SID',
      to: phoneNumber,
      message,
    };
  }

  try {
    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phoneNumber,
    });

    console.log('✓ Twilio SMS response:', {
      status: result.status,
      sid: result.sid,
      to: result.to,
      from: result.from,
    });
    return {
      success: true,
      simulated: false,
      status: result.status,
      sid: result.sid,
      result,
    };
  } catch (error) {
    console.error('✗ Twilio SMS error:', {
      code: error.code,
      message: error.message,
      status: error.status,
      moreInfo: error.moreInfo,
      to: phoneNumber,
      from: process.env.TWILIO_PHONE_NUMBER,
    });
    throw error;
  }
};

export default {
  sendWhatsAppTemplate,
  sendWhatsAppText,
  sendSMS,
};
