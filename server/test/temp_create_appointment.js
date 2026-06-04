const body = {
  name: 'Test User',
  phone: '9515942071',
  appointmentTime: new Date(Date.now() + 15 * 60000).toISOString(),
  notes: 'Automated test',
};

const response = await fetch('http://localhost:5001/api/appointments', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(body),
});

const text = await response.text();
console.log('STATUS', response.status);
console.log(text);
