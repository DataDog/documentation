---
description: Datadog の各製品における検索機能
further_reading:
- link: /getting_started/search/
  tag: ドキュメント
  text: 検索の開始方法
title: 製品固有の検索
---
## 概要 {#overview}

各 Datadog 製品は、そのユースケースに最適化された独自の検索機能を提供しています。このページでは、ニーズに合ったドキュメントを見つけられるよう、製品固有の検索構文に関するリソースの包括的な一覧を提供します。

## 検索構文ファミリー {#search-syntax-families}

Datadog 製品には、検索構文の主なファミリーが 2 つあります。

**メトリクスベースの構文**: Metrics と Cloud Cost Management で使用され、タグによるフィルタリングと集計を行う時系列データのクエリに用います。

**イベントベースの構文**: Log Management で使用され、トレース、RUM(リアルユーザーモニタリング)、CI/CD(継続的インテグレーション/継続的デリバリー)、Observability Pipelines など、他の多くの Datadog 製品でも採用されています。この構文は、ブール演算子とパターンマッチングを使用した柔軟なファセット検索を提供します。

## Metrics {#metrics}

Metrics では、時系列データのフィルタリングと集計に特化したメトリクスベースの構文を使用します。

詳細については、[高度なフィルタリング][1]を参照します。

### 主な機能 {#key-capabilities}
* ブール論理 (`AND`、`OR`、`NOT`) または記号演算子 (`&&`、`||`、`!`) を使用したタグベースのフィルタリング
* メトリクス名とタグ値に対するワイルドカードマッチング
* 複数のタグディメンションによる集計
* 動的ダッシュボード用のテンプレート変数フィルタリング
* クエリを整理するためのメトリクス名前空間フィルタリング
メトリクス名の* **大文字と小文字を区別するマッチング**

{{% collapse-content title="構文の例" level="h3" expanded=false %}}

```text
# Filter metrics by tag
system.cpu.idle{host:prod-*}

# Boolean operators for tag filtering
avg:system.cpu.user{env:staging AND (availability-zone:us-east-1a OR availability-zone:us-east-1c)} by {availability-zone}

# Combine multiple tag filters
system.disk.used{env:production,datacenter:us-east-1}

# Wildcard filtered query
avg:system.disk.in_use{!device:/dev/loop*} by {device}

# Wildcard matching on tags
aws.ec2.cpuutilization{instance-type:t3.*}

# Exclude specific tags
system.mem.used{env:production AND NOT service:test}
```
{{% /collapse-content %}}


## Logs {#logs}

Log Management ではイベントベースの検索構文を使用しており、これが他の多くの製品の検索機能の基盤となっています。

ログ検索の演算子、ワイルドカード、ファセット、高度なクエリに関する完全なリファレンスについては、[ログ検索構文][2]を参照します。

### 主な機能 {#key-capabilities-1}
* ワイルドカードとフレーズマッチングを使用したログメッセージ全体の全文検索
* 属性 (タグ、カスタムフィールド、標準属性) に対する構造化されたファセット検索
* 解析パターンを使用したパターンの検出と抽出
* 高度なブール演算子 (AND、OR、NOT) とグループ化
* 数値およびタイムスタンプの範囲クエリ

{{% collapse-content title="構文の例" level="h3" expanded=false %}}

```text
# Search for error messages containing "timeout"
status:error "timeout"

# Query HTTP errors with status codes 500-599
@http.status_code:[500 TO 599]

# Combine multiple conditions
service:web-api env:(production OR dev) AND @duration:>1000

# Wildcard search for specific services
service:payment-* AND status:error

# Exclude specific values
env:production NOT service:background-worker
```
{{% /collapse-content %}}

## トレース {#traces}

APM(アプリケーションパフォーマンスモニタリング) と分散トレーシングでは、イベントベースの検索構文を使用してスパンとトレースをクエリします。

サービス、リソース、タグのフィルターを使用してスパンとトレースをクエリする方法の詳細については、[トレースクエリ構文][3]を参照します。

### 主な機能 {#key-capabilities-2}
* サービス、オペレーション、リソース名によるスパンのクエリ
* トレースレベルおよびスパンレベルのタグによるフィルタリング
* 複数のサービスにまたがる分散トレースの検索
* パフォーマンス分析のための所要時間に基づくクエリ
* ステータスコードとエラーメッセージによるエラー追跡

{{% collapse-content title="構文の例" level="h3" expanded=false %}}

```text
# Find errors in a specific service
service:payment-api status:error

# Query by resource and HTTP method
resource_name:"/api/v1/checkout" @http.method:POST

# Search for slow traces
service:web-api* @duration:>1s

# Trace queries across service dependencies
@span.parent.service:frontend service:backend

# Filter by custom span tags
service:database @db.statement:"SELECT *" @db.row_count:>1000
```
{{% /collapse-content %}}

## 製品固有の追加リソース {#additional-product-specific-resources}

{{< whatsnext desc="その他の Datadog 製品に関する製品固有の検索構文ドキュメント: " >}}
  {{< nextlink href="/continuous_integration/explorer/search_syntax" >}}CI Visibility Explorer: パイプライン、テスト、CI/CD イベントのクエリ{{< /nextlink >}}
  {{< nextlink href="/continuous_delivery/explorer/search_syntax" >}}CD Visibility Explorer: デプロイイベントと実行の検索とフィルタリング{{< /nextlink >}}
  {{< nextlink href="/monitors/manage/search" >}}Monitor Search: ステータス、タイプ、タグ、アラート条件によるモニターの検索とフィルタリング{{< /nextlink >}}
  {{< nextlink href="/observability_pipelines/processors/filter" >}}Observability Pipelines Filter Processor: パイプラインデータをフィルタリングするためのクエリ構文{{< /nextlink >}}
  {{< nextlink href="/product_analytics/analytics_explorer/search_syntax" >}}Product Analytics Explorer Search: ユーザーインタラクションと製品分析イベントの検索{{< /nextlink >}}
  {{< nextlink href="/quality_gates/explorer/search_syntax" >}}Quality Gates Explorer Syntax: 品質ゲートルールと評価結果のクエリ{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/" >}}RUM Explorer Search: ユーザーセッション、ビュー、アクション、エラーの検索{{< /nextlink >}}
  {{< nextlink href="/security/sensitive_data_scanner/scanning_rules/custom_rules" >}}Sensitive Data Scanner Custom Rules: 機密データをスキャンするための正規表現パターンとマッチング構文{{< /nextlink >}}
  {{< nextlink href="/events/explorer/searching" >}}Service Management Events Search: サービス管理イベントのクエリとフィルタリング{{< /nextlink >}}
  {{< nextlink href="/ddsql_reference" >}}ログ用 SQL(構造化照会言語) リファレンス: 高度なログ分析のための SQL 構文{{< /nextlink >}}
  {{< nextlink href="/tests/explorer/search_syntax" >}}Test Optimization Explorer Search Syntax: テスト実行データの検索と分析{{< /nextlink >}}
  {{< nextlink href="/observability_pipelines/search_syntax/logs" >}}Observability Pipelines Search Syntax: プロセッサ用のログをフィルタリングする{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/metrics/advanced-filtering
[2]: /ja/logs/explorer/search_syntax
[3]: /ja/tracing/trace_explorer/query_syntax