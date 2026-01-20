# CapCut サポートチャットボット

CapCutの使い方サポート、動画編集の基本知識や技術的なアドバイスを提供するチャットボットです。LINE WORKSなどのチャットツール上で動作します。

## 主な機能

### 1. CapCut使い方サポート
- 基本操作のガイド
- 各機能の使い方説明
- トラブルシューティング
- ショートカット・小技の紹介

### 2. 動画編集の基本知識・技術的アドバイス
- 動画編集の基礎理論
- 効果的なカット・トランジションの使い方
- 色調補正・フィルターの選び方
- 音声編集のベストプラクティス
- エクスポート設定の最適化

### 3. 編集ワークフローの最適化
- 効率的な編集手順の提案
- プロジェクト管理のアドバイス
- 時短テクニック
- 品質向上のためのチェックリスト

## システム構成

```
capcut-support-bot/
├── server/                 # バックエンドサーバー（Node.js + Express）
│   ├── index.js           # メインサーバー
│   ├── routes/            # APIルート
│   ├── services/          # ビジネスロジック
│   └── knowledge/         # CapCut知識ベース
├── client/                # テスト用Webインターフェース
│   ├── index.html
│   └── style.css
├── config/                # 設定ファイル
└── docs/                  # ドキュメント
```

## 技術スタック

- **バックエンド**: Node.js + Express
- **チャット連携**: LINE WORKS Webhook API
- **AI機能**: OpenAI API（GPT-4）
- **データベース**: JSON形式の知識ベース

## セットアップ

### 1. 依存関係のインストール

```bash
cd /home/user/webapp
npm install
```

### 2. 環境変数の設定

`.env`ファイルを作成して以下を設定：

```env
PORT=3000
OPENAI_API_KEY=your_openai_api_key
LINE_WORKS_BOT_ID=your_bot_id
LINE_WORKS_BOT_SECRET=your_bot_secret
LINE_WORKS_API_ID=your_api_id
LINE_WORKS_DOMAIN_ID=your_domain_id
```

### 3. サーバーの起動

```bash
npm start
```

開発モード：
```bash
npm run dev
```

## API エンドポイント

### POST /api/chat
チャットメッセージを受信して応答を返す

**リクエスト:**
```json
{
  "message": "CapCutでテキストを追加する方法を教えて",
  "userId": "user123"
}
```

**レスポンス:**
```json
{
  "response": "CapCutでテキストを追加する手順は...",
  "suggestions": ["次のステップ", "関連する機能"]
}
```

### POST /webhook/lineworks
LINE WORKS からのWebhookを受信

### GET /api/knowledge
CapCut知識ベースのカテゴリ一覧を取得

## LINE WORKS 連携設定

1. LINE WORKS Developer Consoleでボットを作成
2. Webhook URLを設定: `https://your-domain.com/webhook/lineworks`
3. 必要な権限を付与
4. ボットIDとシークレットを環境変数に設定

## 知識ベースの構造

```json
{
  "categories": {
    "basic_operations": {
      "title": "基本操作",
      "topics": [...]
    },
    "effects": {
      "title": "エフェクト・フィルター",
      "topics": [...]
    },
    "audio": {
      "title": "音声編集",
      "topics": [...]
    }
  }
}
```

## 開発ロードマップ

- [x] プロジェクト構造の作成
- [ ] バックエンドAPI実装
- [ ] LINE WORKS連携
- [ ] CapCut知識ベース構築
- [ ] AI応答生成機能
- [ ] テストインターフェース
- [ ] ドキュメント整備

## ライセンス

MIT License

## サポート

質問や問題がある場合は、Issueを作成してください。
