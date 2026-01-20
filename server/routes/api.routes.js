import express from 'express';
import aiService from '../services/ai.service.js';

const router = express.Router();

/**
 * POST /api/chat
 * チャットメッセージを受信して応答を返す
 */
router.post('/chat', async (req, res) => {
  try {
    const { message, userId = 'default' } = req.body;

    if (!message) {
      return res.status(400).json({
        error: 'Message is required'
      });
    }

    // AI応答を生成
    const result = await aiService.generateResponse(message, userId);

    res.json({
      success: true,
      ...result
    });

  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

/**
 * GET /api/knowledge
 * 知識ベースのカテゴリ一覧を取得
 */
router.get('/knowledge', (req, res) => {
  try {
    const categories = aiService.getCategories();
    res.json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('Knowledge API error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * GET /api/knowledge/:category
 * 特定カテゴリのトピック一覧を取得
 */
router.get('/knowledge/:category', (req, res) => {
  try {
    const { category } = req.params;
    const categoryData = aiService.getCategoryTopics(category);

    if (!categoryData) {
      return res.status(404).json({
        success: false,
        error: 'Category not found'
      });
    }

    res.json({
      success: true,
      ...categoryData
    });
  } catch (error) {
    console.error('Knowledge API error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * GET /api/knowledge/:category/:topic
 * 特定トピックの詳細を取得
 */
router.get('/knowledge/:category/:topic', (req, res) => {
  try {
    const { category, topic } = req.params;
    const topicData = aiService.getTopic(category, topic);

    if (!topicData) {
      return res.status(404).json({
        success: false,
        error: 'Topic not found'
      });
    }

    res.json({
      success: true,
      topic: topicData
    });
  } catch (error) {
    console.error('Knowledge API error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

/**
 * POST /api/search
 * 知識ベースを検索
 */
router.post('/search', (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Query is required'
      });
    }

    const results = aiService.searchKnowledgeBase(query);

    res.json({
      success: true,
      query,
      results
    });
  } catch (error) {
    console.error('Search API error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

export default router;
