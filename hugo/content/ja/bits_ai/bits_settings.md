---
description: Bits AI が組織について知る内容、ツールとの統合方法、チームでの利用方法を設定します。
further_reading:
- link: /bits_ai/
  tag: ドキュメント
  text: Bits AI の概要
- link: /account_management/billing/ai_credits/
  tag: ドキュメント
  text: AIクレジット
title: Bits AI 設定
---
## 概要 {#overview}

Bits AI 設定を使用して、Bits が組織について知る内容、ツールへの接続方法、チームでの利用方法を制御します。

Bits AI 設定を開くには、[{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][16] に移動します。特定の設定を見つけるには、検索バーを使用します。

現在の請求期間における自分の AI Credits の使用状況を確認するには、設定メニューの {{< ui >}}My Bits Usage{{< /ui >}} を確認します。

## ナレッジ設定 {#knowledge-settings}

ナレッジ設定は、Bits に組織に関するコンテキストを提供します。これにより、Bits は組織の用語や慣習を使い、過去の作業から学習できます。

### Bits.md {#bitsmd}

Bits.md は、Bits に環境に関する構造化されたコンテキストを提供する Markdown ファイルです。これを使用して、タグ付けの慣習、アーキテクチャパターン、用語集の用語、調査のベストプラクティスなど、チーム固有の知識を追加します。また、[統合](#integrations) で接続した外部 MCP サーバーをいつ使用するかを Bits に指示することもできます。このコンテキストは、Bits がより正確なクエリを作成し、チームと同じ用語を使用するのに役立ちます。

Bits.md は、次の 2 つのレベルで設定できます。

- **ユーザーレベルの設定**: 言語設定など、Bits の応答を自分向けに調整する指示です。
- **組織レベルの設定**: システム固有のコンテキストなど、組織全体に適用される指示です。

Bits.md は、[Bits Chat][9] および [Bits Investigation][10] にのみ適用されます。各レベルで、指示を調査、Chat、またはその両方のどれに適用するかを選択します。Bits は、Bits.md の作成や改善にも役立ちます。

詳細については、[Bits.md][1] を参照します。

### スキル {#skills}

スキルは、Bits やその他の AI (人工知能) エージェントが再利用できるドメイン知識と指示です。スキルはエージェントにタスク固有のコンテキストを与えるため、各プロンプトで同じ情報を繰り返す必要はありません。例えば、インシデント対応プロセスやサービスオーナーシップの運用ルールを説明するスキルを作成します。

詳細については、[スキルライブラリ][2]を参照してください。

### メモリ {#memories}

Bits Investigation は、フィードバックから学習し、今後の調査を改善します。Bits は、過去の修正の適用、効果的なクエリの再利用、調査手順の優先順位付けに関連するメモリを選択します。

詳細については、[フィードバックとメモリ][3]を参照してください。

## 管理設定 {#administration-settings}

管理設定では、Bits のツールへの接続方法と、Bits が実行できることを制御します。

### 統合 {#integrations}

統合により、Bits Investigation をオブザーバビリティデータやソースコードに接続できます。カスタムの MCP 統合や標準の MCP 統合を接続することもできます。

詳細については、[統合と設定][4]を参照してください。

### ガードレール {#guardrails}

ガードレールは、調査後に Bits がインフラストラクチャに対して実行できる修復アクションを制御するルールです。各ガードレールは、そのスコープに一致する特定のアクションとリソースに適用されます。たとえば、チェックアウトチームの誰かがアクションを承認した後に、Bits が `service:checkout` のデプロイをロールバックできるようにするガードレールを作成できます。

詳細については、[Bits Guardrails][5] を参照します。

### アクション履歴 {#action-history}

アクション履歴は、Bits が実行したすべてのアクションの監査可能な記録です。各アクションについて、その実行の詳細、そのアクションに適用されたガードレール、およびそのアクションにつながった調査を確認できます。

詳細については、[アクション履歴の確認][15]を参照してください。

### クレジット使用状況 {#credit-usage}

クレジット使用状況設定を使用して、組織の AI Credits の使用状況を追跡および管理します。AI Credits は、Bits Chat、Bits Investigation、Bits Code、Bits Agent Builder、Bits Database Optimization で共有されます。

[クレジット使用状況設定][17]から、次のことができます。

- **使用状況の表示**: 現在の請求期間における [AI Credits][6] の使用状況の内訳を、ユーザー別、チーム別、自律型エージェント別、Bits 製品別に確認できます。人によるものではない使用は、{{< ui >}}Autonomous Agents{{< /ui >}} に計上されます。たとえば、自動的にトリガーされた調査は、自律型エージェントとしてカウントされます。
- **制限の設定**: 組織、ロール、個々のユーザー、サービスアカウントに対して、月次の AI Credits 制限を設定します。制限を設定するには、`billing_edit` 権限が必要です。詳細については、[AI クレジット制限][12] を参照します。
- **請求データのエンリッチメント**: [{{< ui >}}Billing enrichment{{< /ui >}}][18] を使用して、AI Credits の使用状況データにタグを追加します。たとえば、チームやコストセンターのタグを追加します。詳細については、[請求データのエンリッチメント][13] を参照します。

ユーザーが制限に達する前に通知を受け取るには、AI Credits の使用状況メトリクスに対するメトリクスモニターを作成します。詳細については、[使用状況の監視][14] を参照します。

### レガシーモニターの調査 {#legacy-monitor-investigations}

[{{< ui >}}Legacy Monitor Investigations{{< /ui >}}][19] は、以前に個別に自動調査を有効にしたモニターを管理する場合にのみ使用します。1 つ以上のモニターに対して新しい自動調査を設定するには、[Autonomous Ops スコープを作成][20] を選択します。

{{< ui >}}Open Monitor Management{{< /ui >}} をクリックして、既存の自動調査を表示またはオフにします。これらの調査は、無効にするまでアクティブなままです。このページから追加のモニターに対して自動調査を有効にすることはできません。

これらのモニターでは、モニターがアラート状態に移行すると自動調査が開始されます。警告状態やデータなし状態への移行、[再通知](/monitors/notify/#renotify)、テスト通知では、自動調査はトリガーされません。

### 詳細設定 {#advanced}

詳細設定を使用して、Bits Investigation のレート制限を設定します。詳細については、[レート制限の設定][8] を参照します。

## 詳細情報{#further-reading}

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
[19]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations
[20]: /ja/bits_ai/bits_autonomous_operations/#create-a-scope