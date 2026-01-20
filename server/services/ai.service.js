import OpenAI from 'openai';
import knowledgeBase from '../knowledge/capcut-knowledge-base.json' assert { type: 'json' };

class AIService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    this.knowledgeBase = knowledgeBase;
  }

  /**
   * ユーザーのメッセージから関連する知識ベースのトピックを検索
   */
  searchKnowledgeBase(query) {
    const results = [];
    const queryLower = query.toLowerCase();

    // 全カテゴリーのトピックを検索
    for (const [categoryKey, category] of Object.entries(this.knowledgeBase)) {
      for (const topic of category.topics) {
        // 質問、回答、タグで検索
        const matchScore = this.calculateMatchScore(queryLower, topic);
        if (matchScore > 0) {
          results.push({
            ...topic,
            category: category.title,
            categoryKey: categoryKey,
            score: matchScore
          });
        }
      }
    }

    // スコアでソート
    return results.sort((a, b) => b.score - a.score).slice(0, 5);
  }

  /**
   * マッチスコアを計算
   */
  calculateMatchScore(query, topic) {
    let score = 0;
    
    // 質問とのマッチ
    if (topic.question.toLowerCase().includes(query)) {
      score += 10;
    }
    
    // タグとのマッチ
    for (const tag of topic.tags) {
      if (query.includes(tag.toLowerCase())) {
        score += 5;
      }
    }
    
    // 回答とのマッチ
    if (topic.answer.toLowerCase().includes(query)) {
      score += 2;
    }

    // 部分一致
    const queryWords = query.split(/\s+/);
    for (const word of queryWords) {
      if (word.length > 1) {
        if (topic.question.toLowerCase().includes(word)) score += 1;
        if (topic.tags.some(tag => tag.toLowerCase().includes(word))) score += 1;
      }
    }

    return score;
  }

  /**
   * AIによる応答生成
   */
  async generateResponse(userMessage, userId = 'default') {
    try {
      // 知識ベースから関連情報を検索
      const relevantTopics = this.searchKnowledgeBase(userMessage);
      
      // コンテキストを構築
      let context = '';
      if (relevantTopics.length > 0) {
        context = '関連する情報:\n\n';
        relevantTopics.forEach((topic, index) => {
          context += `【${topic.category}】${topic.question}\n${topic.answer}\n\n`;
        });
      }

      // システムプロンプト
      const systemPrompt = `あなたはCapCut（動画編集アプリ）の使い方をサポートする親切なアシスタントです。

【あなたの役割】
1. CapCutの使い方を分かりやすく説明する
2. 動画編集の基本知識や技術的なアドバイスを提供する
3. 編集ワークフローの最適化に関するアドバイスをする

【応答のガイドライン】
• 初心者にも分かりやすい言葉で説明
• 具体的な手順を番号付きで提示
• 💡 実用的なヒントやコツを添える
• 絵文字を適度に使って親しみやすく
• 関連する機能や次のステップを提案

【トーン】
• 親切で丁寧
• 専門用語は避けるか、説明を添える
• ポジティブで励まし的

以下の知識ベースを参考に回答してください：
${context}`;

      // OpenAI APIでレスポンス生成
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: 1000
      });

      const response = completion.choices[0].message.content;

      // 関連トピックの提案
      const suggestions = relevantTopics
        .slice(0, 3)
        .map(topic => topic.question);

      return {
        response,
        suggestions,
        relevantTopics: relevantTopics.slice(0, 3).map(t => ({
          question: t.question,
          category: t.category
        }))
      };

    } catch (error) {
      console.error('AI response generation error:', error);
      
      // フォールバック: 知識ベースのみで応答
      const relevantTopics = this.searchKnowledgeBase(userMessage);
      if (relevantTopics.length > 0) {
        const topTopic = relevantTopics[0];
        return {
          response: `${topTopic.answer}\n\n他にご質問があればお気軽にどうぞ！`,
          suggestions: relevantTopics.slice(1, 4).map(t => t.question),
          relevantTopics: relevantTopics.slice(0, 3).map(t => ({
            question: t.question,
            category: t.category
          }))
        };
      }

      return {
        response: '申し訳ございません。その質問への回答が見つかりませんでした。もう少し詳しく教えていただけますか？\n\n例えば：\n• テキストを追加する方法を知りたい\n• 音楽の音量を調整したい\n• エクスポート設定について知りたい',
        suggestions: [
          'テキストを追加する方法',
          '音楽を追加する方法',
          'エクスポート設定について'
        ],
        relevantTopics: []
      };
    }
  }

  /**
   * カテゴリ一覧を取得
   */
  getCategories() {
    return Object.entries(this.knowledgeBase).map(([key, category]) => ({
      key,
      title: category.title,
      description: category.description,
      topicCount: category.topics.length
    }));
  }

  /**
   * 特定カテゴリのトピック一覧を取得
   */
  getCategoryTopics(categoryKey) {
    const category = this.knowledgeBase[categoryKey];
    if (!category) return null;

    return {
      title: category.title,
      description: category.description,
      topics: category.topics.map(topic => ({
        id: topic.id,
        question: topic.question,
        tags: topic.tags
      }))
    };
  }

  /**
   * 特定トピックの詳細を取得
   */
  getTopic(categoryKey, topicId) {
    const category = this.knowledgeBase[categoryKey];
    if (!category) return null;

    const topic = category.topics.find(t => t.id === topicId);
    if (!topic) return null;

    // 関連トピックの詳細も取得
    const relatedTopicsDetails = topic.relatedTopics
      ? topic.relatedTopics.map(relatedId => {
          for (const cat of Object.values(this.knowledgeBase)) {
            const relatedTopic = cat.topics.find(t => t.id === relatedId);
            if (relatedTopic) {
              return {
                id: relatedTopic.id,
                question: relatedTopic.question,
                category: cat.title
              };
            }
          }
          return null;
        }).filter(Boolean)
      : [];

    return {
      ...topic,
      category: category.title,
      relatedTopicsDetails
    };
  }
}

export default new AIService();
