import axios from 'axios';

class LineWorksService {
  constructor() {
    this.botId = process.env.LINE_WORKS_BOT_ID;
    this.botSecret = process.env.LINE_WORKS_BOT_SECRET;
    this.apiId = process.env.LINE_WORKS_API_ID;
    this.domainId = process.env.LINE_WORKS_DOMAIN_ID;
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  /**
   * アクセストークンを取得
   */
  async getAccessToken() {
    // トークンがまだ有効ならそれを返す
    if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.accessToken;
    }

    try {
      const response = await axios.post(
        'https://auth.worksmobile.com/oauth2/v2.0/token',
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: this.apiId,
          client_secret: this.botSecret,
          scope: 'bot'
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      this.accessToken = response.data.access_token;
      // トークンの有効期限を設定（少し余裕を持たせる）
      this.tokenExpiry = Date.now() + (response.data.expires_in - 300) * 1000;
      
      return this.accessToken;
    } catch (error) {
      console.error('Failed to get LINE WORKS access token:', error.response?.data || error.message);
      throw new Error('LINE WORKS authentication failed');
    }
  }

  /**
   * メッセージを送信
   */
  async sendMessage(userId, message, suggestions = []) {
    try {
      const accessToken = await this.getAccessToken();
      
      // テキストメッセージの構築
      const messageContent = {
        content: {
          type: 'text',
          text: message
        }
      };

      // サジェスチョンがあれば追加
      if (suggestions.length > 0) {
        messageContent.content.postback = {
          data: 'suggestion',
          displayText: '関連する質問',
          inputText: suggestions[0]
        };
      }

      const response = await axios.post(
        `https://www.worksapis.com/v1.0/bots/${this.botId}/users/${userId}/messages`,
        messageContent,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Failed to send LINE WORKS message:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * リッチメニュー付きメッセージを送信
   */
  async sendRichMessage(userId, message, buttons = []) {
    try {
      const accessToken = await this.getAccessToken();
      
      const messageContent = {
        content: {
          type: 'button_template',
          contentText: message,
          actions: buttons.map(button => ({
            type: 'message',
            label: button.label,
            text: button.text
          }))
        }
      };

      const response = await axios.post(
        `https://www.worksapis.com/v1.0/bots/${this.botId}/users/${userId}/messages`,
        messageContent,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Failed to send LINE WORKS rich message:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Webhookシグネチャを検証
   */
  verifySignature(signature, body) {
    const crypto = require('crypto');
    const webhookSecret = process.env.LINE_WORKS_WEBHOOK_SECRET;
    
    if (!webhookSecret) {
      console.warn('LINE_WORKS_WEBHOOK_SECRET not set, skipping signature verification');
      return true;
    }

    const hash = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(body))
      .digest('base64');

    return signature === hash;
  }

  /**
   * Webhookイベントを処理
   */
  async handleWebhook(event) {
    try {
      const { type, source, content } = event;

      // メッセージイベントのみ処理
      if (type !== 'message') {
        return null;
      }

      const userId = source.userId;
      const messageText = content.text;

      return {
        userId,
        message: messageText,
        type: content.type
      };
    } catch (error) {
      console.error('Failed to handle LINE WORKS webhook:', error);
      throw error;
    }
  }

  /**
   * ボット情報を取得
   */
  async getBotInfo() {
    try {
      const accessToken = await this.getAccessToken();
      
      const response = await axios.get(
        `https://www.worksapis.com/v1.0/bots/${this.botId}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Failed to get bot info:', error.response?.data || error.message);
      throw error;
    }
  }
}

export default new LineWorksService();
