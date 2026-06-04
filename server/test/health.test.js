import { spawn } from 'child_process';
import axios from 'axios';
import { expect } from 'chai';
import path from 'path';

const serverPath = path.resolve(process.cwd(), 'server.js');

describe('Server health', function () {
  this.timeout(20000);
  let serverProcess;

  before((done) => {
    serverProcess = spawn(process.execPath, [serverPath], {
      cwd: process.cwd(),
      env: { ...process.env, NODE_ENV: 'test', PORT: '5002' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let finished = false;
    const finish = (err) => {
      if (finished) {
        return;
      }
      finished = true;
      cleanup();
      done(err);
    };

    const onData = (data) => {
      const s = data.toString();
      if (s.includes('Server is ready') || s.includes('Server running')) {
        finish();
      }
    };

    const cleanup = () => {
      serverProcess.stdout.off('data', onData);
      serverProcess.stderr.off('data', onData);
    };

    serverProcess.stdout.on('data', onData);
    serverProcess.stderr.on('data', onData);

    // fallback: poll health endpoint
    const max = 15;
    let i = 0;
    const interval = setInterval(async () => {
      i++;
      try {
        const res = await axios.get('http://localhost:5002/health');
        if (res.status === 200) {
          clearInterval(interval);
          cleanup();
          return done();
        }
      } catch (e) {
        // ignore
      }
      if (i >= max) {
        clearInterval(interval);
        cleanup();
        done(new Error('Server did not become ready in time'));
      }
    }, 1000);
  });

  it('responds to /health', async () => {
    const res = await axios.get('http://localhost:5002/health');
    expect(res.status).to.equal(200);
    expect(res.data).to.have.property('success', true);
  });

  after(() => {
    if (serverProcess && !serverProcess.killed) {
      serverProcess.kill();
    }
  });
});
