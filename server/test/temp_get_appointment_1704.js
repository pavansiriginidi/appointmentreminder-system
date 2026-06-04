const id = '1704d1bb-6373-4b71-9791-90d5e325329d';
const res = await fetch(`http://localhost:5001/api/appointments/${id}`);
const data = await res.json();
console.log(JSON.stringify(data, null, 2));
