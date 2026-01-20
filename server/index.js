import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import apiRoutes from './routes/api.routes.js';
import webhookRoutes from './routes/webhook.routes.js';

// 環境変数の読み込み
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ミドルウェア
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ログミドルウェア
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// 静的ファイル（クライアント）
app.use(express.static('client'));

// ヘルスチェック
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ルート
app.get('/', (req, res) => {
  res.json({
    name: 'CapCut Support Bot API',
    version: '1.0.0',
    description: 'CapCut使い方サポートチャットボット',
    endpoints: {
      health: '/health',
      api: '/api',
      webhook: '/webhook',
      docs: '/docs'
    }
  });
});

// APIルート
app.use('/api', apiRoutes);

// Webhookルート
app.use('/webhook', webhookRoutes);

// 404ハンドラー
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path
  });
});

// エラーハンドラー
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// サーバー起動
app.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║       CapCut Support Bot Server                              ║
║                                                               ║
║       Status: Running ✓                                       ║
║       Port: ${PORT}                                            ║
║       Environment: ${process.env.NODE_ENV || 'development'}                              ║
║                                                               ║
║       Endpoints:                                              ║
║       • Health Check: http://localhost:${PORT}/health          ║
║       • API: http://localhost:${PORT}/api                      ║
║       • Webhook: http://localhost:${PORT}/webhook              ║
║       • Client: http://localhost:${PORT}                       ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);
});

// グレースフルシャットダウン
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

export default app;
