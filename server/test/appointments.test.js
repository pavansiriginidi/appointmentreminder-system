import { spawn } from 'child_process';
import axios from 'axios';
import { expect } from 'chai';
import path from 'path';

const serverPath = path.resolve(process.cwd(), 'server.js');

describe('Appointments API', function () {
  this.timeout(30000);
  let serverProcess;

  before((done) => {
    let started = false;
    const finishStarted = (err) => {
      if (!started) {
        started = true;
        done(err);
      }
    };

    serverProcess = spawn(process.execPath, [serverPath], {
      cwd: process.cwd(),
      env: { ...process.env, NODE_ENV: 'test', PORT: '5003' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const onData = (data) => {
      const s = data.toString();
      if (s.includes('Server is ready') || s.includes('Server running')) {
        serverProcess.stdout.off('data', onData);
        serverProcess.stderr.off('data', onData);
        return finishStarted();
      }
    };

    serverProcess.stdout.on('data', onData);
    serverProcess.stderr.on('data', onData);

    // fallback polling
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      try {
        const res = await axios.get('http://localhost:5003/health');
        if (res.status === 200) {
          clearInterval(interval);
          serverProcess.stdout.off('data', onData);
          serverProcess.stderr.off('data', onData);
          return finishStarted();
        }
      } catch (e) {
        // ignore
      }
      if (attempts > 20) {
        clearInterval(interval);
        return finishStarted(new Error('Server did not start in time'));
      }
    }, 500);
  });

  it('creates, retrieves, and cancels an appointment', async () => {
    const appointmentTime = new Date();
    appointmentTime.setMinutes(0, 0, 0);
    appointmentTime.setHours(appointmentTime.getHours() + 26);

    // Create
    const createRes = await axios.post('http://localhost:5003/api/appointments', {
      name: 'Integration Test User',
      phone: '7207807989',
      appointmentTime,
      notes: 'Integration test',
    });

    expect(createRes.status).to.equal(201);
    expect(createRes.data).to.have.property('data');
    const id = createRes.data.data.id;
    expect(id).to.be.a('string');

    // Retrieve
    const getRes = await axios.get(`http://localhost:5003/api/appointments/${id}`);
    expect(getRes.status).to.equal(200);
    expect(getRes.data.data).to.have.property('id', id);

    // Cancel
    const delRes = await axios.delete(`http://localhost:5003/api/appointments/${id}`);
    expect(delRes.status).to.equal(200);
    expect(delRes.data).to.have.property('success', true);
  });

  after(() => {
    if (serverProcess && !serverProcess.killed) serverProcess.kill();
  });
});
