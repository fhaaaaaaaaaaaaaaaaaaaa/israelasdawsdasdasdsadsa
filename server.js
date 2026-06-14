require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');

const app = express();
const AWS = process.env.SINT_AWS_URL;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/search', (req, res) => {
  const { db, q } = req.query;
  const time = new Date().toLocaleTimeString('he-IL', { hour12: false });
  console.log(`[${time}] ${db} → "${q}"`);

  const qs = new URLSearchParams(req.query).toString();
  let raw = '';
  http.get(`${AWS}/api/search?${qs}`, { headers: { 'X-Sint-Key': process.env.SINT_SECRET || '' } }, (upstream) => {
    res.setHeader('Content-Type', 'application/json');
    upstream.on('data', chunk => raw += chunk);
    upstream.on('end', () => {
      try {
        const json = JSON.parse(raw);
        console.log(`         ${json.total ?? 0} תוצאות`);
        res.send(raw);
      } catch {
        res.send(raw);
      }
    });
  }).on('error', () => {
    console.log(`         ❌ AWS unreachable`);
    res.json({ results: [], error: 'AWS server unreachable' });
  });
});

app.listen(3000, () => console.log('http://localhost:3000'));
