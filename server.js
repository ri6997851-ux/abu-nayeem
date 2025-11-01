// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const MFILE = path.join(__dirname, 'messages.json');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// ensure messages.json exists
if (!fs.existsSync(MFILE)) {
  fs.writeFileSync(MFILE, JSON.stringify([],'',2));
}

// receive message from public form
app.post('/submit', (req, res) => {
  try {
    const { name, subject, message } = req.body || {};
    if (!message || !message.toString().trim()) {
      return res.status(400).json({ success:false, error: 'Empty message' });
    }
    const entry = {
      id: Date.now(),
      name: name || 'Anonymous',
      subject: subject || '',
      message: message.toString(),
      ts: new Date().toISOString()
    };
    const data = JSON.parse(fs.readFileSync(MFILE, 'utf8'));
    data.push(entry);
    fs.writeFileSync(MFILE, JSON.stringify(data, null, 2));
    console.log('New message:', entry);
    return res.json({ success:true });
  } catch (err) {
    console.error('Submit error:', err);
    return res.status(500).json({ success:false, error: err.message });
  }
});

// admin API: get all messages (latest first)
app.get('/messages', (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(MFILE, 'utf8'));
    // return most recent first
    res.json(data.slice().reverse());
  } catch (err) {
    res.status(500).json([]);
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
