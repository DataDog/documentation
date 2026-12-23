---
aliases:
- /ja/dora_metrics/ai-impact/
- /ja/dora_metrics/ai_impact/
description: AI コーディングエージェントとレビューエージェントがソフトウェアデリバリーのパフォーマンスに与える影響の測定
further_reading:
- link: /delivery_performance/ai_impact/setup
  tag: ドキュメント
  text: AI Impact の設定
- link: /delivery_performance/dora_metrics/
  tag: ドキュメント
  text: DORA Metrics について
- link: /delivery_performance/dora_metrics/setup/
  tag: ドキュメント
  text: DORA Metrics の設定
- link: /delivery_performance/dora_metrics/calculation/
  tag: ドキュメント
  text: DORA メトリクスの計算方法
- link: https://www.datadoghq.com/blog/devex-measurement-pitfalls-ai-era/
  tag: ブログ
  text: AI 時代に開発者エクスペリエンスを測定する際に避けるべき 5 つの落とし穴
- link: https://www.datadoghq.com/blog/ai-impact/
  tag: ブログ
  text: Datadog AI Impact による、AI コーディングツールがソフトウェアデリバリーに与える実際の影響の測定
- link: https://www.datadoghq.com/blog/how-to-measure-developer-experience-in-the-ai-era/
  tag: ブログ
  text: AI 時代における開発者エクスペリエンスの測定方法
title: AI Impact
---
{{< callout url="#" btn_hidden="true" header="Preview への参加" >}}
AI Impact は、すべての Datadog のお客様に Preview として提供されています。
{{< /callout >}}

AI Impact は、AI コーディングツールがソフトウェアデリバリーのパフォーマンスに与える影響を測定します。エンジニアリングリーダーは、AI ツールを使用する作業とその他の作業の成果や、ツール同士を比較し、導入と標準化の判断に役立てることができます。リポジトリ、チーム、サービスなどの単位で影響を分析します。

<div class="alert alert-info">AI Impact は相関関係を示すものであり、因果関係を示すものではありません。AI ツールを使用する作業とその他の作業との成果の差は、AI ツールがその差を引き起こしたことの証明にはなりません。</div>

## はじめに {#getting-started}

デプロイメント、コミット、プルリクエストのデータを使用して [DORA Metrics][1] を設定すると、Datadog は一部の AI アクティビティを自動的に検出します。AI ツールは、AI の関与を示すことが多いコミット内の共同作成者の署名、レビューコメント、その他の作成者情報を通じて特定される場合があります。組織内の AI アクティビティをより完全に把握するには、[Set Up AI Impact][2] を参照し、組織で使用する AI ツールとその貢献を特定するソースとマッピングルールを設定します。

## コーディングエージェント {#coding-agents}

{{< ui >}}Coding Agents{{< /ui >}} ビューは、開発者のコード作成を支援するコーディングアシスタントと、自らプルリクエスト (PR) を作成する自律型エージェントを対象としています。各ツールがどの程度広く採用されているかを示し、ツールがデリバリーの成果に与える影響を比較します。同じインパクトメトリクスが、コーディングアシスタントと自律型エージェントの両方に適用されます。結果を AI ツール、LLM、チーム、リポジトリなどのディメンションでグループ化します。

{{< img src="/delivery_performance/ai_impact/coding-agents.png" alt="コーディングアシスタントと自律型エージェントの影響を示す Coding Agents ビュー" >}}

### コーディングエージェントのインパクトメトリクス {#impact-metrics-for-coding-agents}

インパクトメトリクスは、AI が関与する PR、デプロイ、作成者と、関与しないものを比較します。

| メトリクス | 定義 |
|--------|------------|
| AI 支援 PR | 少なくとも 1 つの AI 支援コミットを含む PR の数を、PR の総数で割った値|
| PR スループット | AI 支援を受けた作成者と受けていない作成者の、ユーザー 1 人 1 日あたりのデプロイ済み PR 数の比較|
| PR サイクルタイム | AI 支援 PR と非 AI 支援 PR の、マージまでの時間の中央値の比較計測は、PR の最初のコミット時、または PR が作成された時のいずれか早い方から開始されます。|
| 変更失敗率 | 各デプロイにおける AI 支援コミットの割合で重み付けした失敗率と、非 AI 支援コミットの割合で重み付けした失敗率の比較例えば、失敗したデプロイで 10 件のコミットのうち 3 件が AI による支援を受けていた場合、その失敗の 30% のみが AI に起因するとみなされます。|
| 復旧時間 | AI 支援コミットを含む失敗したデプロイと、含まない失敗したデプロイの復旧時間の中央値の比較|
| PR サイズ (GitHub のみ) | AI 支援 PR と非 AI 支援 PR の、PR あたりの平均変更行数の比較|
| CI 失敗率 | AI 支援 PR と非 AI 支援 PR の、失敗した CI ジョブの割合の比較CI Visibility が必要です。|
| CI 障害継続時間 | AI 支援 PR と非 AI 支援 PR の、各 PR のコミットを通じて CI が失敗状態にあった合計時間の比較CI Visibility が必要です。|
| 新規不安定テスト率 | AI 支援 PR と非 AI 支援 PR の、少なくとも 1 つの新しい不安定なテストを導入した PR の割合の比較Test Optimization が必要です。|
| パッチカバレッジ | AI 支援 PR と非 AI 支援 PR の、変更行のうちテストでカバーされた行の割合の中央値の比較Code Coverage が必要です。|

PR サイズ、CI、カバレッジのメトリクスを決定するフィールドについては、[収集されるデータ][4] を参照してください。

<div class="alert alert-info">変更失敗率には、コード変更に関連付けられたデプロイのみが含まれます。変更失敗率には、コード変更に関連付けられたデプロイのみが含まれます。これは、すべての種類のデプロイをカウントする標準の DORA 変更失敗率とは異なります。</div>

<div class="alert alert-info">GitHub の場合のみ、PR レベルのメトリクスから、すべてのコミットがボットによって作成された PR を除外します。これにより、自動化されたアクティビティが非 AI ベースラインから除外されます。</div>

### コーディングエージェントの検出方法{#how-detection-works-for-coding-agents}

Datadog は、[DORA Metrics][1] を設定すると、一部の AI アクティビティを自動的に検出します。ソースには、コミットメタデータの共同作成者パターン、プロバイダー統合、プルリクエストラベル、マッピングルール、およびユーザー自身が送信するデータが含まれます。Datadog がコーディングアシスタントや自律型エージェントを検出する方法の詳細については、[AI 検出の仕組み][3] を参照してください。

## レビューエージェント{#review-agents}

{{< ui >}}Review Agents{{< /ui >}}ビューは、PRをレビューするレビューエージェントを対象としています。これを使用して、有用なフィードバックを提供するエージェントを確認し、どのエージェントを使い続け、どのエージェントをより広く展開するかを判断します。開発者が各エージェントの指摘にどれくらいの頻度で対処しているか、そのレビューが変更失敗率とどのように関連しているか、そして人間のレビュー作業がどれだけ残っているかを比較します。

{{< img src="/delivery_performance/ai_impact/review-agents.png" alt="レビューエージェントが PR に与える影響を示す Review Agents ビュー" style="width:100%;" >}}

### レビューエージェントのインパクトメトリクス {#impact-metrics-for-review-agents}

インパクトメトリクスは、レビューエージェントがレビューした PR と、エージェントがレビューしていない PR を比較します。一部のメトリクスは GitHub でのみ利用できるデータに依存しますが、その他のメトリクスはサポートされているすべての Git プロバイダーで利用できます。

| メトリクス | 定義 | 利用可能なプロバイダー |
|--------|------------|--------------|
| エージェントがレビューした PR | レビューエージェントがレビューした PR の数と割合| すべてのプロバイダー |
| 指摘事項のある PR | エージェントが少なくとも 1 つの指摘を残した、レビュー済み PR の数と割合| GitHub のみ |
| 対処された指摘 | エージェントが提案した変更のうち、開発者が対処したものの数と割合提案が指すコードがその後変更され、GitHub が [**Outdated**] とマークすると、その提案は対処済みとしてカウントされます。| GitHub のみ |
| 変更失敗率 | レビューエージェントがレビューした PR と、レビューエージェントがレビューしていない PR の変更失敗率の比較| すべてのプロバイダー |
| レビュアーのコメント | レビューエージェントがレビューした PR に人間のレビュアーが残したコメントの平均数と、レビューエージェントがレビューしていない PR での平均数の比較| GitHub のみ |
| レビュー時間 | PR がレビュー可能としてマークされてから承認されるまでの時間の中央値を、レビューエージェントを使用していない PR の場合と比較したものです。| すべてのプロバイダー |

### レビューエージェントの検出の仕組み {#how-detection-works-for-review-agents}

Datadog は一般的なレビューエージェントを自動的に検出します。GitHub では、レビューエージェントが PR またはレビューコメントにサムズアップのリアクションを残すか、レビューコメントを残すと、PR がレビュー済みとしてカウントされます。その他のサポートされている Git プロバイダーでは、エージェントがレビューコメントを残す必要があります。カスタムレビューエージェントを追跡するには、そのレビューコメントまたは GitHub のリアクションの作成者のログイン名に一致するマッピングルールを定義します。[レビューエージェントの設定][5]を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/delivery_performance/dora_metrics/setup/
[2]: /ja/delivery_performance/ai_impact/setup/
[3]: /ja/delivery_performance/ai_impact/setup/#how-ai-detection-works
[4]: /ja/delivery_performance/dora_metrics/data_collected/#pull-request-fields
[5]: /ja/delivery_performance/ai_impact/setup/#set-up-review-agents