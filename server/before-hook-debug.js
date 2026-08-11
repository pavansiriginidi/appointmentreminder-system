import { spawn } from 'child_process';
import axios from 'axios';
import path from 'path';

const serverPath = path.resolve(process.cwd(), 'server.js');
const serverProcess = spawn(process.execPath, [serverPath], {
  cwd: process.cwd(),
  env: { ...process.env, NODE_ENV: 'test', PORT: '5003' },
  stdio: ['ignore', 'pipe', 'pipe'],
});

let started = false;
const onData = (data) => {
  const s = data.toString();
  console.log('DATA>', s);
  if (s.includes('Server is ready') || s.includes('Server running')) {
    started = true;
    console.log('match ready');
  }
};
serverProcess.stdout.on('data', onData);
serverProcess.stderr.on('data', onData);

let attempts = 0;
const interval = setInterval(async () => {
  attempts++;
  try {
    const res = await axios.get('http://localhost:5003/health');
    console.log('health', res.status);
    if (res.status === 200) {
      clearInterval(interval);
      serverProcess.stdout.off('data', onData);
      serverProcess.stderr.off('data', onData);
      console.log('server ready via health');
      serverProcess.kill();
    }
  } catch (e) {
    console.log('health err', e.message);
  }
  if (attempts > 20) {
    clearInterval(interval);
    console.log('timed out');
    serverProcess.kill();
  }
}, 500);
