import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for Telegram Bot Webhook (Example)
  app.post('/api/webhook', (req, res) => {
    const { message } = req.body;
    if (message) {
      console.log('Received message from Telegram:', message.text);
      // Here you would handle bot commands like /start, /balance, etc.
    }
    res.sendStatus(200);
  });

  // API Route to trigger push notifications (Example)
  app.post('/api/notify', (req, res) => {
    const { userId, text } = req.body;
    console.log(`Sending notification to user ${userId}: ${text}`);
    // In a real app, you would call the Telegram Bot API:
    // https://api.telegram.org/bot<token>/sendMessage?chat_id=<userId>&text=<text>
    res.json({ success: true, message: 'Notification queued' });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
