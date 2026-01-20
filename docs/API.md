# CapCut サポートボット - API ドキュメント

## ベースURL

開発環境: `http://localhost:3000`
本番環境: `https://your-domain.com`

## 認証

現在、パブリックAPIは認証不要です。本番環境では適切な認証を実装してください。

---

## エンドポイント一覧

### 1. ヘルスチェック

サーバーの状態を確認します。

**エンドポイント:** `GET /health`

**レスポンス例:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-20T10:00:00.000Z",
  "uptime": 3600,
  "environment": "development"
}
```

---

### 2. チャット

ユーザーメッセージに対してAI応答を生成します。

**エンドポイント:** `POST /api/chat`

**リクエストボディ:**
```json
{
  "message": "テキストを追加する方法を教えて",
  "userId": "user123"
}
```

**パラメータ:**
- `message` (required): ユーザーのメッセージ
- `userId` (optional): ユーザーID（デフォルト: "default"）

**レスポンス例:**
```json
{
  "success": true,
  "response": "CapCutでテキストを追加する手順：\n1. 下部メニューから「テキスト」をタップ...",
  "suggestions": [
    "テキストにアニメーションを付ける",
    "自動字幕を追加する方法"
  ],
  "relevantTopics": [
    {
      "question": "テキストにアニメーションを付ける",
      "category": "テキスト・ステッカー"
    }
  ]
}
```

---

### 3. 知識ベース - カテゴリ一覧

すべてのカテゴリを取得します。

**エンドポイント:** `GET /api/knowledge`

**レスポンス例:**
```json
{
  "success": true,
  "categories": [
    {
      "key": "basic_operations",
      "title": "基本操作",
      "description": "CapCutの基本的な使い方と操作方法",
      "topicCount": 4
    },
    {
      "key": "text_and_stickers",
      "title": "テキスト・ステッカー",
      "description": "テキスト、字幕、ステッカーの追加と編集",
      "topicCount": 3
    }
  ]
}
```

---

### 4. 知識ベース - カテゴリ詳細

特定カテゴリのトピック一覧を取得します。

**エンドポイント:** `GET /api/knowledge/:category`

**パラメータ:**
- `category`: カテゴリキー（例: `basic_operations`）

**レスポンス例:**
```json
{
  "success": true,
  "title": "基本操作",
  "description": "CapCutの基本的な使い方と操作方法",
  "topics": [
    {
      "id": "import_video",
      "question": "動画をインポートする方法",
      "tags": ["import", "video", "基本", "初心者"]
    }
  ]
}
```

---

### 5. 知識ベース - トピック詳細

特定トピックの詳細を取得します。

**エンドポイント:** `GET /api/knowledge/:category/:topic`

**パラメータ:**
- `category`: カテゴリキー
- `topic`: トピックID

**レスポンス例:**
```json
{
  "success": true,
  "topic": {
    "id": "import_video",
    "question": "動画をインポートする方法",
    "answer": "CapCutで動画をインポートする手順：\n1. ホーム画面で「新しいプロジェクト」をタップ...",
    "tags": ["import", "video", "基本", "初心者"],
    "category": "基本操作",
    "relatedTopicsDetails": [
      {
        "id": "arrange_clips",
        "question": "クリップを並べ替える方法",
        "category": "基本操作"
      }
    ]
  }
}
```

---

### 6. 検索

知識ベースを検索します。

**エンドポイント:** `POST /api/search`

**リクエストボディ:**
```json
{
  "query": "音楽"
}
```

**レスポンス例:**
```json
{
  "success": true,
  "query": "音楽",
  "results": [
    {
      "id": "add_music",
      "question": "音楽を追加する方法",
      "answer": "BGMの追加手順：...",
      "tags": ["music", "audio", "BGM"],
      "category": "音声編集",
      "categoryKey": "audio_editing",
      "score": 15
    }
  ]
}
```

---

## Webhook エンドポイント

### 7. LINE WORKS Webhook

LINE WORKS からのWebhookイベントを受信します。

**エンドポイント:** `POST /webhook/lineworks`

**ヘッダー:**
- `X-WORKS-Signature`: Webhook署名（検証用）

**リクエストボディ:**
LINE WORKS のWebhookイベントフォーマットに従います。

**レスポンス例:**
```json
{
  "success": true,
  "message": "Webhook processed successfully"
}
```

---

### 8. テスト用Webhook

開発・テスト用のWebhookエンドポイントです。

**エンドポイント:** `POST /webhook/test`

**リクエストボディ:**
```json
{
  "message": "テストメッセージ",
  "userId": "test-user"
}
```

**レスポンス例:**
```json
{
  "success": true,
  "response": "AI応答",
  "suggestions": ["提案1", "提案2"],
  "note": "This is a test response. In production, this would be sent to LINE WORKS."
}
```

---

## エラーレスポンス

### 400 Bad Request
```json
{
  "success": false,
  "error": "Message is required"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Topic not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error",
  "message": "詳細なエラーメッセージ（開発環境のみ）"
}
```

---

## レート制限

現在、レート制限は実装されていません。本番環境では適切なレート制限を実装してください。

---

## サンプルコード

### JavaScript (Fetch API)

```javascript
// チャットメッセージ送信
async function sendMessage(message) {
  const response = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ message })
  });
  
  const data = await response.json();
  return data;
}

// カテゴリ一覧取得
async function getCategories() {
  const response = await fetch('http://localhost:3000/api/knowledge');
  const data = await response.json();
  return data.categories;
}
```

### cURL

```bash
# チャット
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "テキストを追加する方法を教えて"}'

# カテゴリ一覧
curl http://localhost:3000/api/knowledge

# カテゴリ詳細
curl http://localhost:3000/api/knowledge/basic_operations

# トピック詳細
curl http://localhost:3000/api/knowledge/basic_operations/import_video

# 検索
curl -X POST http://localhost:3000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query": "音楽"}'
```
