# CapCut サポートボット - セットアップガイド

## 概要

このドキュメントでは、CapCutサポートボットをLINE WORKSと連携させる手順を説明します。

## 前提条件

- Node.js 18.x 以上
- LINE WORKS アカウント（管理者権限）
- OpenAI API キー

## セットアップ手順

### 1. 依存関係のインストール

```bash
cd /home/user/webapp
npm install
```

### 2. LINE WORKS Bot の作成

1. [LINE WORKS Developer Console](https://developers.worksmobile.com/)にアクセス
2. 「Bot」→「Bot 追加」をクリック
3. Bot 情報を入力：
   - Bot名: CapCut サポートボット
   - 説明: CapCutの使い方をサポートするボット
   - アイコン: お好みの画像

4. Bot を作成後、以下の情報をメモ：
   - Bot ID
   - Bot Secret

### 3. API 2.0 アプリの作成

1. Developer Console で「API 2.0」→「アプリ追加」
2. アプリ情報を入力：
   - アプリ名: CapCut Support Bot API
   - スコープ: `bot` を選択

3. アプリ作成後、以下をメモ：
   - Client ID (API ID)
   - Client Secret
   - Domain ID

### 4. Webhook 設定

1. Bot 設定画面で「Callback URL」を設定
2. 本番環境のURL例: `https://your-domain.com/webhook/lineworks`
3. 開発環境では ngrok などのトンネリングツールを使用：

```bash
# ngrok のインストール（未インストールの場合）
npm install -g ngrok

# トンネルの起動
ngrok http 3000

# 表示されたURLをCallback URLに設定
# 例: https://xxxx-xx-xx-xx-xx.ngrok.io/webhook/lineworks
```

4. 「検証」ボタンをクリックして接続を確認

### 5. 環境変数の設定

`.env` ファイルを作成：

```bash
cp .env.example .env
```

`.env` ファイルを編集：

```env
PORT=3000
NODE_ENV=development

# OpenAI API Configuration
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# LINE WORKS Configuration
LINE_WORKS_BOT_ID=xxxxxxxx
LINE_WORKS_BOT_SECRET=xxxxxxxxxxxxxxxx
LINE_WORKS_API_ID=xxxxxxxxxxxxxxxx
LINE_WORKS_DOMAIN_ID=xxxxxxxx
LINE_WORKS_WEBHOOK_SECRET=xxxxxxxxxxxxxxxx
```

### 6. サーバーの起動

開発モード：
```bash
npm run dev
```

本番モード：
```bash
npm start
```

### 7. 動作確認

#### ローカルテスト

1. ブラウザで `http://localhost:3000` を開く
2. テストインターフェースで質問を入力
3. ボットの応答を確認

#### API テスト

```bash
# ヘルスチェック
curl http://localhost:3000/health

# チャットAPIテスト
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "テキストを追加する方法を教えて"}'

# 知識ベース取得
curl http://localhost:3000/api/knowledge
```

#### LINE WORKS テスト

1. LINE WORKS アプリで作成したBotを検索
2. トークルームでメッセージを送信
3. ボットからの応答を確認

## トラブルシューティング

### Webhook が動作しない

1. Callback URLが正しいか確認
2. サーバーが起動しているか確認
3. ngrok の URL が最新か確認（無料版は起動のたびにURLが変わる）
4. LINE WORKS のログを確認

### OpenAI API エラー

1. API キーが正しいか確認
2. API の使用制限を確認
3. ネットワーク接続を確認

### Bot が応答しない

1. サーバーログを確認
2. LINE WORKS のBot設定を確認
3. 環境変数が正しく設定されているか確認

## 本番環境へのデプロイ

### 推奨プラットフォーム

- **Heroku**: 簡単なデプロイ
- **AWS EC2**: フル制御
- **Google Cloud Run**: サーバーレス
- **DigitalOcean**: コストパフォーマンス

### Heroku デプロイ例

```bash
# Heroku CLI インストール済みの場合

# Heroku アプリ作成
heroku create capcut-support-bot

# 環境変数設定
heroku config:set OPENAI_API_KEY=your_key
heroku config:set LINE_WORKS_BOT_ID=your_bot_id
# ... 他の環境変数も設定

# デプロイ
git push heroku main

# ログ確認
heroku logs --tail
```

デプロイ後、Heroku の URL を LINE WORKS の Callback URL に設定してください。

## セキュリティ考慮事項

1. **環境変数の管理**
   - `.env` ファイルは Git にコミットしない
   - 本番環境では安全な方法で管理

2. **Webhook 検証**
   - 署名検証を必ず有効にする
   - `LINE_WORKS_WEBHOOK_SECRET` を設定

3. **API レート制限**
   - OpenAI API の使用量を監視
   - 必要に応じてキャッシュを実装

4. **HTTPS 必須**
   - 本番環境では必ず HTTPS を使用
   - Let's Encrypt などで証明書を取得

## 追加機能の実装

### カスタム知識ベースの追加

`server/knowledge/capcut-knowledge-base.json` にトピックを追加：

```json
{
  "new_category": {
    "title": "新しいカテゴリ",
    "description": "説明",
    "topics": [
      {
        "id": "topic_id",
        "question": "質問",
        "answer": "回答",
        "tags": ["tag1", "tag2"],
        "relatedTopics": []
      }
    ]
  }
}
```

### ログ機能の追加

ユーザーの質問をログに記録して分析に活用できます。

## サポート

問題が発生した場合は、以下を確認してください：

1. サーバーログ
2. LINE WORKS Developer Console のログ
3. OpenAI API のステータス

それでも解決しない場合は、GitHub Issues で報告してください。
