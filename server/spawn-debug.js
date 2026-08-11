import { spawn } from 'child_process';
import path from 'path';

const serverPath = path.resolve(process.cwd(), 'server.js');
console.log('execPath', process.execPath);
console.log('serverPath', serverPath);

const child = spawn(process.execPath, [serverPath], {
  cwd: process.cwd(),
  env: { ...process.env, NODE_ENV: 'test', PORT: '5003' },
  stdio: ['ignore', 'pipe', 'pipe'],
});

child.stdout.on('data', (data) => {
  process.stdout.write(`OUT> ${data}`);
});
child.stderr.on('data', (data) => {
  process.stderr.write(`ERR> ${data}`);
});
child.on('close', (code) => {
  console.log(`child exit ${code}`);
  process.exit(code ?? 0);
});

setTimeout(() => {
  console.log('killing child');
  child.kill();
}, 20000);
