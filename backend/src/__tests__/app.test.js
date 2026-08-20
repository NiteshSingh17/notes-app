const http = require('http');
const app = require('../app');

let server;
let baseUrl;

beforeAll((done) => {
  server = app.listen(0, () => {
    const { port } = server.address();
    baseUrl = `http://localhost:${port}`;
    done();
  });
});

afterAll((done) => {
  server.close(done);
});

describe('Health Check', () => {
  test('GET /health returns ok status', async () => {
    const res = await fetch(`${baseUrl}/health`);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.status).toBe('ok');
    expect(data.timestamp).toBeDefined();
  });
});

describe('404 Handler', () => {
  test('GET /nonexistent returns 404', async () => {
    const res = await fetch(`${baseUrl}/nonexistent`);
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.error.message).toBe('Not Found');
  });
});

describe('POST /api/query', () => {
  test('returns 400 when question is missing', async () => {
    const res = await fetch(`${baseUrl}/api/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe('Question is required');
  });

  test('returns 400 for empty question', async () => {
    const res = await fetch(`${baseUrl}/api/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: '   ' }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe('Question cannot be empty');
  });
});

describe('POST /api/items/ingest', () => {
  test('returns 400 when type is missing', async () => {
    const res = await fetch(`${baseUrl}/api/items/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe('Type is required');
  });

  test('returns 400 for invalid type', async () => {
    const res = await fetch(`${baseUrl}/api/items/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'video' }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe('Type must be note or url');
  });

  test('returns 400 for invalid URL format', async () => {
    const res = await fetch(`${baseUrl}/api/items/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'url', url: 'not-a-url' }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe('Invalid URL format');
  });
});
