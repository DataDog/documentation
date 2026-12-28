---
aliases:
- /ja/bits_ai/bits_ai_security_analyst
description: Bits Security Analyst がどのように Cloud SIEM シグナルを自律的に調査し、対応を支援するかを学びます。
further_reading:
- link: https://www.datadoghq.com/blog/bits-ai-security-analyst/
  tag: ブログ
  text: Bits AI Security Analyst で Cloud SIEM の調査を自動化する
- link: https://www.datadoghq.com/blog/cloud-siem-whats-new-rsa-2026
  tag: ブログ
  text: 'Cloud SIEM の新機能: AI を活用した調査、強化された脅威インテリジェンス、スケーラブルなセキュリティ運用'
- link: https://www.datadoghq.com/blog/cloud-security-investigation-ai/
  tag: ブログ
  text: Bits Security Analyst を使用してクラウドの認証情報侵害を調査する方法
- link: https://www.datadoghq.com/blog/datadog-google-cloud-ai-stack/
  tag: ブログ
  text: Datadog を使用して Google Cloud AI スタックを評価、最適化、保護する
title: Bits Security Analyst
---
## 概要 {#overview}

Bits Security Analyst は、Cloud SIEM シグナルをエンドツーエンドで調査する自律型 AI エージェントです。セキュリティシグナルとログをクエリし、データに基づいた推論を使用して各シグナルの判定を推奨します。結論に達すると、ノイズの多いルールの調整から緩和アクションの実行まで、対応方法を提案します。手作業とアナリストの疲労を軽減することで、Bits Security Analyst はセキュリティ運用をより円滑かつ効率的にします。

{{< img src="bits_ai/bits_security_analyst_signals_explorer_01.png" alt="[Bits Security Analyst] タブの Cloud SIEM シグナルエクスプローラー" style="width:100%;" >}}

### 主な機能 {#key-capabilities}

- **自律的な調査**: 検知ルールで Bits Security Analyst を有効にすると、Bits はそのルールが生成する対象シグナルをすべて調査し、判定の根拠を示したうえで、シグナルを [Benign](良性)、[Suspicious](疑わしい)、[Malicious](悪意あり) のいずれかに分類します。
- **組織のコンテキスト**: ナレッジソースにより、Bits は組織の環境、ポリシー、およびチームが特定の状況にどのように対処するかを学習します。
- **ユーザーへの連絡**: Bits はシグナルに関与したユーザーにメッセージを送り、そのアクティビティを実行したかどうかを確認し、その回答を証拠として使用できます。
- **対応**: Bits は、ルールの調整や調査から実行できる緩和アクションなど、各調査の次のステップを提案します。
- **プログラムによるアクセス**: API を通じて、または Datadog MCP Server に接続された AI エージェントから調査結果を取得します。

## 開始する {#get-started}

1. [前提条件](#prerequisites)を確認します。
2. [Bits Security Analyst のセットアップ][1]を行い、調査対象とするルールを選択します。
3. CrowdStrike や SentinelOne など、認証情報が必要なログソースの[認証情報][2]を追加します。
4. 調査に組織の状況が反映されるよう、[ナレッジソース][3]を追加します。

### 前提条件 {#prerequisites}

- 組織で Cloud SIEM の非レガシーバージョンを使用している必要があります。サポートが必要な場合は、[Datadog サポート][4]にお問い合わせください。
- Bits Security Analyst をセットアップするには、**Bits Security Analyst Config Write** [権限][5]が必要です。

## 機能 {#features}

{{< whatsnext desc="Bits Security Analyst の使い方: " >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/configure" >}}<u>Bits Security Analyst のセットアップ</u>: Bits を有効にし、ルールを選択し、サードパーティのソースを接続し、ユーザーへの連絡を設定します。{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/investigate_signals" >}}<u>Bits Security Analyst による調査</u>: 調査、判定、証拠、ユーザーへの連絡、通知を確認します。{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/knowledge_sources" >}}<u>ナレッジソース</u>: Bits に組織のコンテキスト、状況のコンテキスト、スキルを提供します。{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/respond" >}}<u>Bits Security Analyst による対応</u>: ノイズの多いルールを調整し、緩和アクションを実行し、カスタム緩和ワークフローを使用します。{{< /nextlink >}}
  {{< nextlink href="/bits_ai/bits_security_analyst/mcp_api" >}}<u>API および MCP</u>: プログラムを使用して調査にアクセスします。{{< /nextlink >}}
{{< /whatsnext >}}

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_security_analyst/configure#enable-bits-security-analyst
[2]: /ja/bits_ai/bits_security_analyst/configure#connect-third-party-sources
[3]: /ja/bits_ai/bits_security_analyst/knowledge_sources
[4]: /ja/help
[5]: /ja/account_management/rbac/permissions#cloud-security-platform