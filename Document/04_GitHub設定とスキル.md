# GitHub設定と運用

このリポジトリには静的な公開ページとその編集元を保存しています。ルートの `.nojekyll`、`robots.txt`、`sitemap.xml` が公開用の設定です。チェックインされている `.github/` には [Actions 障害調査用スキル](../.github/skills/github-actions-failure-debugging/SKILL.md) があり、プロジェクト独自のワークフロー定義はありません。

## 更新を反映する前に

1. [ビルド手順](02_プロジェクト構造.md) に従い、編集元と公開ファイルを更新する。
2. ローカルサーバーで確認し、`git status --short` と `git diff --stat` で対象の差分を見る。
3. 編集元、配信用アセット、生成された HTML・JSON・サイトマップを一緒に管理する。

## 個別に実行する連携

| 用途 | 場所とコマンド | 更新されるもの |
| --- | --- | --- |
| 英語記事の翻訳 | `WebSite/` で `npm run translate:blog` | Gemini または GitHub のプロバイダーで英語原稿を作成 |
| 人気記事 | `WebSite/` で `npm run fetch:popular` | Search Console の結果を `assets/data/popular.json` に保存 |
| サイトマップ送信 | `WebSite/` で `bash tools/submit_sitemap.sh` | PHP と Composer の依存関係を使って Search Console へ送信 |
| 未使用 CSS の調査 | `WebSite/` で `npm run build:refactor` | 未使用の可能性があるセレクタを端末に表示 |

通常ビルドがローカルの `.env` から環境変数に反映するのは [公開用の設定項目](../WebSite/tools/load-build-config.js) だけです。外部から届いた原稿・コードを初めてビルドするときは、認証ファイルや環境変数に鍵のないチェックアウトを使います。問い合わせと「いいね」の Apps Script は個別にデプロイします。[受信側の反映手順](06_セキュリティ調査.md)

翻訳は `GEMINI_API_KEY` または `GITHUB_TOKEN` を使用します。Search Console の認証ファイルは `GSC_KEY_FILE` で指定できます。ローカルの `.env` とサービスアカウントの認証ファイルは Git の管理対象外です。

CSS の候補には実行時に付くクラスも含まれます。`build:refactor:apply` は CSS を書き換えるため、通常のビルドから独立しています。
