# YouTube TV

YouTubeのURLを複数入力すると、テレビのように連続再生するWebアプリ。

## 使い方

1. ローカルサーバーを起動:
   ```
   cd ~/git/youtube-tv
   python3 -m http.server 8080
   ```
2. ブラウザで http://localhost:8080 にアクセス
3. YouTube URLを1行に1つずつ入力
4. 「再生」ボタンをクリック

## 操作方法

- ⏮ / ← : 前の動画
- ⏭ / → : 次の動画
- ⏸ / Space : 一時停止/再生
- マウスを動かすと操作パネルが表示（3秒で自動非表示）

## 技術構成

- YouTube IFrame Player API
- HTML / CSS / JavaScript（バンドラー不要）

## ファイル構成

```
youtube-tv/
├── index.html   # メインHTML
├── style.css    # スタイルシート
├── app.js       # YouTube Player API制御
└── README.md
```
