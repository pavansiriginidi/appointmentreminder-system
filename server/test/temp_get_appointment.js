const id = '255eeecb-6e2e-4225-ba5c-3cac2cd971e2';

const res = await fetch(`http://localhost:5001/api/appointments/${id}`);
const data = await res.json();
console.log(JSON.stringify(data, null, 2));
