#!/usr/bin/env node
const http = require('http');
const PORT = process.env.MOCK_WALLET_PORT || 48082;

const server = http.createServer(async (req, res) => {
  if (req.method !== 'POST') return res.writeHead(404) && res.end();
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => {
    try {
      const json = JSON.parse(body);
      const method = json.method || (json.params && json.params.method);
      let out = {};
      if (method === 'create_wallet') out = { result: {} };
      else if (method === 'open_wallet') out = { result: {} };
      else if (method === 'restore_deterministic_wallet') out = { result: {} };
      else if (method === 'get_balance') out = { result: { balance: 123, unlocked_balance: 100 } };
      else out = { result: {} };
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(out));
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: e.message }));
    }
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Mock wallet-rpc listening on http://127.0.0.1:${PORT}`);
});

// graceful shutdown
process.on('SIGINT', () => { server.close(() => process.exit(0)); });
process.on('SIGTERM', () => { server.close(() => process.exit(0)); });
