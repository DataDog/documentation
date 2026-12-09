---
aliases:
- /ja/integrations/guide/source-code-integration/
description: APM と統合するソースコードインテグレーションを設定して、テレメトリをリポジトリとリンクし、CI パイプラインのアーティファクトに Git
  情報を埋め込み、ソースコード管理のインテグレーションを使用して Datadog 内でインラインコードスニペットを生成します。
further_reading:
- link: https://www.datadoghq.com/blog/bitbucket-cloud-source-code-integration/
  tag: ブログ
  text: Datadog の Bitbucket Cloud ソースコードインテグレーションによるコードのトラブルシューティングとセキュリティ保護の迅速化
title: Source Code Integration
---
Datadog の Source Code Integration を使用すると、Git リポジトリを Datadog に接続して、Datadog プラットフォーム全体でさまざまなソースコード関連機能を有効にできます。関連するソースコード行にアクセスして、スタックトレースやスロープロファイルなどの問題をデバッグできます。

{{< img src="source_code_integration/inline-code-snippet.png" alt="Java RuntimeException のインラインコードスニペットと、GitHub でコードを表示するためのボタン" style="width:100%;">}}

## セットアップと機能 {#setup-and-features}

{{< whatsnext desc="ソースコードインテグレーションのセットアップと機能については、以下のページを参照してください。" >}}
    {{< nextlink href="source_code/source-code-management" >}}ソースコード管理プロバイダーのインテグレーション{{< /nextlink >}}
    {{< nextlink href="source_code/service-mapping" >}}サービスマッピング
  およびテレメトリタグ付け{{< /nextlink >}}
    {{< nextlink href="source_code/resource-mapping" >}}Kubernetes リソースマッピング{{< /nextlink >}}
    {{< nextlink href="source_code/snippets-and-links" >}}コードスニペットとコンテキストリンク{{< /nextlink >}}
    {{< nextlink href="source_code/pr-comments" >}}PR (プルリクエスト) コメント{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}