import express from 'express';
import lineWorksService from '../services/lineworks.service.js';
import aiService from '../services/ai.service.js';

const router = express.Router();

/**
 * POST /webhook/lineworks
 * LINE WORKS からのWebhookを受信
 */
router.post('/lineworks', async (req, res) => {
  try {
    // シグネチャ検証
    const signature = req.headers['x-works-signature'];
    if (signature && !lineWorksService.verifySignature(signature, req.body)) {
      return res.status(401).json({
        success: false,
        error: 'Invalid signature'
      });
    }

    // Webhookイベントを処理
    const event = req.body;
    const messageData = await lineWorksService.handleWebhook(event);

    if (!messageData) {
      // メッセージイベント以外は無視
      return res.json({ success: true });
    }

    const { userId, message } = messageData;

    // AI応答を生成
    const result = await aiService.generateResponse(message, userId);

    // LINE WORKSにメッセージを送信
    if (result.suggestions && result.suggestions.length > 0) {
      // サジェスチョン付きで送信
      await lineWorksService.sendRichMessage(
        userId,
        result.response,
        result.suggestions.slice(0, 3).map(suggestion => ({
          label: suggestion.substring(0, 20) + (suggestion.length > 20 ? '...' : ''),
          text: suggestion
        }))
      );
    } else {
      // 通常のテキストメッセージを送信
      await lineWorksService.sendMessage(userId, result.response);
    }

    res.json({
      success: true,
      message: 'Webhook processed successfully'
    });

  } catch (error) {
    console.error('LINE WORKS webhook error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * GET /webhook/lineworks
 * Webhook検証用エンドポイント（LINE WORKSの設定確認用）
 */
router.get('/lineworks', (req, res) => {
  res.json({
    success: true,
    message: 'LINE WORKS webhook endpoint is ready',
    timestamp: new Date().toISOString()
  });
});

/**
 * POST /webhook/test
 * テスト用Webhookエンドポイント
 */
router.post('/test', async (req, res) => {
  try {
    const { message, userId = 'test-user' } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    // AI応答を生成
    const result = await aiService.generateResponse(message, userId);

    res.json({
      success: true,
      ...result,
      note: 'This is a test response. In production, this would be sent to LINE WORKS.'
    });

  } catch (error) {
    console.error('Test webhook error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

export default router;
