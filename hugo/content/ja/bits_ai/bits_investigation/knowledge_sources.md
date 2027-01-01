---
aliases:
- /ja/bits_ai/bits_ai_sre/help_bits_learn/
- /ja/bits_ai/bits_investigation/help_bits_learn/
- /ja/bits_ai/bits_ai_sre/knowledge_sources/
further_reading:
- link: /bits_ai/bits_investigation/improve_accuracy/
  tag: ドキュメント
  text: Bits Investigation の精度向上
title: ナレッジソース
---
Bits Investigation は、以下のナレッジソースを組み合わせることで、時間の経過とともに精度が向上します。
- [**ランブック:**](#runbooks) ステップバイステップのトラブルシューティングガイダンス
- [**bits.md:**](#bitsmd) 環境に関するコンテキスト
- [**フィードバックとメモリ:**](#feedback-and-memories) 過去の調査からの学習内容

## ランブック {#runbooks}
Bits のオンボーディングは、新しいチームメイトを迎えるのと同じように考えます。提供するコンテキストが多いほど、より適切に調査できるようになります。

モニターメッセージにトラブルシューティングの手順を直接追加するか、その手順が記載された Confluence ページへのリンクを追加できます。

- **Datadog テレメトリへのリンクを含める**: モニターメッセージに手順を追加する際は、最も関連性の高いテレメトリへのリンクを含めます。モニターがトリガーされたときに Datadog で最初に確認する場所(ダッシュボード、ログ、トレース、主要なウィジェットを含むノートブックなど)から始めます。リンクに特別な書式は不要です。通常の URL で問題ありません。

これらのリンクはユーザーが定義するため、Bits が確認する対象を制御して、自分が確認するのと同じデータに集中させることができ、チームのワークフローに合わせて調査を調整できます。

- **ノートブック**: モニターには、モニターや関連サービスのトラブルシューティング方法に関する手順が記載されたノートブックへのリンクを含めることができます。ノートブックは Markdown と Datadog クエリの両方をサポートしており、根本原因分析を最適に行うための手順をエージェントに提供します。

- **Confluence 連携**: ランブックが Confluence にある場合は、モニターメッセージに関連ページへのリンクを追加します。調査中、Bits はそのページを読み取り、テレメトリへのリンクを抽出し、可能な限り文書化されたトラブルシューティング手順に従い、推奨事項に修復の指針を組み込みます。

この連携の価値を最大化するために、関連するサービス、依存関係、システムを詳細に文書化し、問題を解決するための明確な段階的手順を記載します。適切に構成された具体的なランブックにより、Bits はより正確で効果的な調査を行うことができます。

Bits は、アクセスできるモニターメッセージ内のリンク(Notebook や [Confluence ページ][3] など)をたどります。

{{< img src="bits_ai/optimization_example.png" alt="最適化ステップを適用したモニターの例" style="width:100%;" >}}

## Bits.md {#bitsmd}

[{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Bits.md{{< /ui >}}][2] で `bits.md` ファイルを作成すると、Bits が環境を調査する方法を事前に指定できます。

`bits.md`は、環境に関する構造化されたコンテキストを Bits に提供する Markdown ファイルです。これは、調査の精度、クエリの構築、および用語の整合性を向上させるための軽量なガイダンスとして機能します。タグ付けの規則、アーキテクチャパターン、用語集の用語、調査のベストプラクティスなど、チーム固有の知識を追加します。

- **適用範囲**: `bits.md` 設定で、{{< ui >}}Investigations{{< /ui >}} と {{< ui >}}Chat{{< /ui >}} のオプションを使用して、そのファイルを使用する Bits 製品を選択します。
- **リンク**: Bits は、アクセスできる `bits.md` 内のリンクをたどることができます。

### bits.md のサンプル {#sample-bitsmd}

{{< code-block lang="markdown" filename="bits.md" collapsible="true" >}}

## Scope rules
- Always carry forward explicit scope from the user (env, service, team, region, namespace).
- Treat mentioned values as hard filters in all queries.
- Do not broaden scope unless explicitly asked.

---

## Tag and naming conventions

### Environment normalization
Environment values may differ across telemetry sources (monitors, APM, logs, tickets).

Example:
- Alerts/APM: `env:blue-prod`
- Logs: `env:prod`

Rule: When switching data sources, normalize to the correct env value for that source before querying.

---

### Service name normalization
Service/application names may appear in different formats across systems (alerts, logs, tickets, asset systems).

Example:
- Alert tag: `checkout_prd`
- Ticketing system: `CHECKOUT`
- Logs: `checkout-service`

Rule:
- Derive a canonical service name.
- Use case-insensitive or wildcard matching when correlating across systems.
- Do not assume naming is identical across tools.

---

## Kubernetes quick checks
For pod issues, check Kubernetes events first:
`source:kubernetes pod_name:<pod> kube_namespace:<namespace>`

Common causes:
- `FailedMount` → missing Secret/ConfigMap
- `ImagePullBackOff` → image/registry issue
- `OOMKilled` → memory pressure

---

## Known noise and false positives
Document recurring patterns that look like incidents but are expected behavior.

Examples:
- Nightly batch jobs trigger CPU spikes between 02:00–02:30 UTC.
- Synthetic monitoring tests intentionally generate short-lived 5xx errors.
- Canary deployments temporarily increase error rates during rollout.
- Autoscaling events may cause brief latency spikes.

Rule:
- Check whether the signal matches a documented noise pattern.
- If behavior matches a known pattern, classify as expected unless additional impact is observed.

{{< /code-block >}}

## フィードバックとメモリ {#feedback-and-memories}

Bits は、過去の調査から以下の 2 つの補完的な方法で学習します。
- [**自動メモリ:**](#automatic-memories) 各調査の後に Bits が自動的に保存する根本原因と学習内容
- [**フィードバックメモリ:**](#feedback-memories) 調査の最後にユーザーが提供する修正と確認内容

### 自動メモリ {#automatic-memories}

{{< img src="bits_ai/automatic_memory_recalled.png" alt="呼び出されたメモリが仮説の調査に活用され、一致した仮説が検証されたことを示す調査ツリー" style="width:100%;" >}}

Bits Investigation は、過去の調査から根本原因と学習内容を自動的に保存し、同じモニターが次にアラートを発した際にそれらを取得します。Bits は過去の調査で得た知識をもとに調査を開始するため、問題をより迅速かつ低コストで解決するのに役立ちます。

自動メモリはユーザーによる操作を必要とせず、以下に説明するフィードバックメモリと併用されます。

### フィードバックメモリ {#feedback-memories}

調査の最後に、Bits が導き出した結論が正しかったかどうかを伝えてください。

{{< img src="bits_ai/help_bits_ai_learn_2.png" alt="調査後の根本原因フィードバックフロー" style="width:100%;" >}}

結論が不正確だった場合は、Bits が見落とした点を明示し、次回どのように対処すべきかを説明した上で、正しい根本原因を Bits に提供してください。フィードバックには以下を含めてください。
- 実際の根本原因を特定する（単に観察された影響や症状だけでなく）
- 関連するサービス、コンポーネント、またはメトリクスを指定する
- 根本原因を示すテレメトリリンクを含める

**質の高い根本原因フィードバックの例**: 「セッションキャッシュのメモリリークによって auth-service ポッドのメモリ使用量が増加し、2025-11-15 14:30 UTC から 2 時間おきに OOM(メモリ不足) キルが発生しています。これは `https://app.datadoghq.com/logs?<rest_of_link>` によって裏付けられています」

すべての肯定的なフィードバック、および Bits のチャットで提供された詳細を含む否定的なフィードバックは、**メモリ**を作成します。Bits は、パフォーマンスを向上させるために、将来の調査で使用するメモリを動的に選択します。過去の修正を類似のコンテキストに適用し、効果的なクエリを再利用し、調査手順の優先順位付けの方法を改善します。これにより、Bits は時間の経過とともに環境に適応し、調査のたびに正確かつ効率的になります。

メモリを表示または削除するには、[{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Memories{{< /ui >}}][1] に移動します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/bits/settings/memories
[2]: https://app.datadoghq.com/bits/settings/bits-md
[3]: /ja/bits_ai/bits_investigation/configure/#confluence