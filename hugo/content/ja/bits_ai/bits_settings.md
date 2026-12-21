---
description: Bits AI が組織について知る内容、ツールとの統合方法、チームでの利用方法を設定します。
further_reading:
- link: /bits_ai/
  tag: ドキュメント
  text: Bits AI の概要
- link: /account_management/billing/ai_credits/
  tag: ドキュメント
  text: AI Credits
title: Bits AI Settings
---
## 概要 {#overview}

Bits AI Settings を使用して、Bits が組織について知る内容、Bits がツールに接続する方法、チームが Bits を使用する方法を制御します。

Bits AI Settings を開くには、[{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][16] に移動します。特定の設定を見つけるには、検索バーを使用します。

現在の請求期間における自分の AI Credits の使用状況を確認するには、設定メニューの {{< ui >}}My Bits Usage{{< /ui >}} を確認します。

## ナレッジ設定 {#knowledge-settings}

ナレッジ設定は Bits に組織の情報を提供し、Bits が組織の用語を使用し、慣習に従い、過去の作業から学習できるようにします。

### Bits.md {#bitsmd}

Bits.md は、Bits に環境に関する構造化された情報を提供する Markdown ファイルです。これを使用して、タグ付けの慣習、アーキテクチャパターン、用語集に記載された用語、調査のベストプラクティスなど、チーム固有の知識を追加します。また、[Integrations](#integrations) で接続した外部 MCP サーバーをいつ使用するかを Bits に指示することもできます。この情報は、Bits がより正確なクエリを作成し、チームと同じ用語を使用するのに役立ちます。

Bits.md は、次の 2 つのレベルで設定できます。

- **ユーザーレベルの設定**: 言語設定など、Bits がユーザーに応答する方法を調整する個人的な指示です。
- **組織レベルの設定**: システム固有の情報など、組織全体に適用される指示です。

Bits.md は、[Bits Chat][9] と [Bits Investigation][10] にのみ適用されます。各レベルについて、指示を調査、Chat、またはその両方のいずれに適用するかを選択します。Bits は、Bits.md の作成や改善にも役立ちます。

詳細については、[Bits.md][1] を参照してください。

### スキル {#skills}

スキルは、Bits やその他の AI エージェントのための再利用可能なドメイン知識および指示です。スキルはエージェントにタスク固有の情報を提供するため、各プロンプトで同じ情報を繰り返す必要はありません。例えば、インシデント対応プロセスやサービスオーナーシップの慣習を記述するスキルを作成します。

詳細については、[Skills Library][2] を参照してください。

### メモリ {#memories}

Bits Investigation は、フィードバックから学習し、今後の調査を改善します。Bits は、過去の修正の適用、効果的なクエリの再利用、調査手順の優先順位付けを行うために、関連するメモリを選択します。

詳細については、[フィードバックとメモリ][3] を参照してください。

## 管理設定 {#administration-settings}

管理設定では、Bits がツールに接続する方法と、Bits が実行できる操作を制御します。

### 統合 {#integrations}

統合により、Bits Investigation をオブザーバビリティデータやソースコードに接続できます。カスタムの MCP 統合や標準の MCP 統合を接続することもできます。

詳細については、[統合と設定][4] を参照してください。

### ガードレール {#guardrails}

ガードレールとは、調査後に Bits がインフラストラクチャに対して実行できる修復アクションを制御するルールです。各ガードレールは、そのスコープに一致する特定のアクションとリソースに適用されます。例えば、チェックアウトチームのメンバーがアクションを承認した後に、Bits が `service:checkout` のデプロイをロールバックできるようにするガードレールを作成できます。

詳細については、[Bits Guardrails][5] を参照してください。

### アクション履歴 {#action-history}

アクション履歴は、Bits が実行したすべてのアクションの監査可能な記録です。各アクションについて、実行の詳細、それをカバーしたガードレール、およびそのアクションにつながった調査を確認できます。

詳細については、[アクション履歴の確認][15] を参照してください。

### クレジット使用状況 {#credit-usage}

クレジット使用状況設定を使用して、組織の AI Credits の使用状況を追跡、管理します。AI Credits は、Bits Chat、Bits Investigation、Bits Code、Bits Agent Builder、Bits Database Optimization で共有されます。

[クレジット使用状況設定][17] から、以下の操作が可能です。

- **使用状況の表示**: 現在の請求期間における [AI Credits][6] の使用状況の内訳を、ユーザー別、チーム別、自律型エージェント別、および Bits 製品別に確認できます。人によらない利用は、{{< ui >}}Autonomous Agents{{< /ui >}} に計上されます。例えば、自動的に開始された調査による利用は、自律型エージェントの区分に計上されます。
- **制限の設定**: 組織、ロール、個々のユーザー、サービスアカウントに対して、月間の AI Credits の使用制限を設定します。制限を設定するには、`billing_edit` 権限が必要です。詳細については、[AI Credit Limits][12] を参照してください。
- **請求データのエンリッチメント**: [{{< ui >}}Billing enrichment{{< /ui >}}][18] を使用して、AI Credits の使用状況データにタグを追加します。例えば、チームやコストセンターのタグを追加します。詳細については、[請求データのエンリッチメント][13] を参照してください。

ユーザーが制限に達する前に通知を受け取るには、AI Credits の使用量メトリクスに対するメトリクスモニターを作成します。詳細については、[使用量の監視][14] を参照してください。

### 詳細設定 {#advanced}

詳細設定を使用して、Bits Investigation のレート制限を設定します。詳細については、[レート制限の設定][8] を参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_investigation/knowledge_sources/#bitsmd
[2]: /ja/bits_ai/skills_library/
[3]: /ja/bits_ai/bits_investigation/knowledge_sources/#feedback-and-memories
[4]: /ja/bits_ai/bits_investigation/configure/
[5]: /ja/bits_ai/bits_remediation/guardrails/
[6]: /ja/account_management/billing/ai_credits/
[8]: /ja/bits_ai/bits_investigation/configure/#configure-rate-limits
[9]: /ja/bits_ai/bits_chat/
[10]: /ja/bits_ai/bits_investigation/
[12]: /ja/account_management/billing/ai_credit_limits/
[13]: /ja/account_management/billing/ai_credits/#billing-enrichment
[14]: /ja/account_management/billing/ai_credits/#monitor-usage
[15]: /ja/bits_ai/bits_remediation/#review-action-history
[16]: https://app.datadoghq.com/bits/settings
[17]: https://app.datadoghq.com/bits/settings/usage
[18]: https://app.datadoghq.com/bits/settings/usage?tab=enrichment