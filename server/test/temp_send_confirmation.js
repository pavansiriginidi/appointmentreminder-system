import { sendConfirmationMessage } from '../services/smsService.js';

const phoneNumber = '+919515942071';
const customerName = 'Test User';
const appointmentTime = new Date().toLocaleString('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

try {
  console.log('Sending confirmation to', phoneNumber);
  const result = await sendConfirmationMessage(phoneNumber, customerName, appointmentTime, true, {
    '1': new Date().toLocaleDateString('en-GB'),
    '2': new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
  });
  console.log('RESULT', JSON.stringify(result, null, 2));
} catch (error) {
  console.error('ERROR', {
    message: error.message,
    code: error.code,
    status: error.status,
    moreInfo: error.moreInfo,
    stack: error.stack?.split('\n').slice(0, 5).join('\n'),
  });
  process.exit(1);
}
