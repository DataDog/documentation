---
description: Bits AI によって特定されたデータベースクエリの最適化を確認し、実装します。
further_reading:
- link: /database_monitoring/
  tag: ドキュメント
  text: Database Monitoring
- link: /database_monitoring/query_metrics/
  tag: ドキュメント
  text: クエリメトリクスの調査
- link: /database_monitoring/connect_dbm_and_apm/
  tag: ドキュメント
  text: Database Monitoring とトレースの関連付け
- link: https://www.datadoghq.com/blog/how-bits-database-optimization-proves-a-query-rewrite-is-faster/
  tag: ブログ
  text: Bits Database Optimization がクエリの書き換えによる高速化を証明する方法
title: Bits Database Optimization
---
<div class="alert alert-info">Bits Database Optimization は、PostgreSQL、MySQL、SQL Server で利用可能です。別のデータベース管理システムのサポートをリクエストするには、Datadog の担当者または <a href="/help/">Datadog Support</a> までお問い合わせください。</div>

## 概要 {#overview}

Bits Database Optimization は、データベース群全体でパフォーマンスの低いクエリを検出し、環境を模したコピーでのシミュレーションによって検証された最適化を特定し、そのクエリを発行したコードを修正するプルリクエストとして結果を提供します。

最適化の候補は、Database Monitoring のテレメトリから自動的に選択されます。候補は、クエリの実行時間、ブロッキングクエリ、およびリグレッションが発生したクエリに焦点を当て、潜在的な影響度が最も高いものから特定されます。

<div class="alert alert-info">Bits Database Optimization は、データベースへの書き込みアクセスを必要とせず、環境内の実データをエクスポートしたり使用したりしません。最適化は、スキーマの統計的特性を利用して生成した合成データを投入したデータベースシミュレーションで、実証的にテストされます。</div>

{{< img src="database_monitoring/database_optimization_panel_overview.png" alt="最適化パネル内の最適化されたクエリ。問題の詳細な概要、最適化されたクエリの差分、PR(プルリクエスト) を作成するためのボタンが表示されています。" style="width:100%;">}}

## 前提条件 {#prerequisites}

- **Database Monitoring** が対象のデータベースインスタンスに対して構成されています。[Database Monitoring のセットアップ][1]を参照します。
- **スキーマコレクション** が対象インスタンスで有効になっています。
- PR の自動作成の場合: 
    - **APM**(アプリケーションパフォーマンスモニタリング) は、対処するクエリを発行するサービスに対して構成されている必要があります。詳細については、[Database Monitoring とトレースの関連付け][2]を参照します。
    - Datadog 組織に **GitHub リポジトリ** がリンクされている必要があります。
- Bits Database Optimization が組織で有効になっています。[Bits AI][6] の利用可能性は、[**Plan & Usage**](プランと使用状況) > [**AI Credits**](AI クレジット) で確認できます。
- 継続的な最適化を構成するには、[**DBM Read**](DBM 読み取り) 権限と [**Org Management**](組織管理) 権限が必要です。

## 継続的な最適化の有効化 {#enable-continuous-optimizations}

1. [Database Monitoring > Optimizations][7] に移動します。
1. 右上の [**Configure**](構成) をクリックします。
1. [**Continuous Optimizations**](継続的な最適化) をオンに切り替えます。
1. 対象のインスタンスを確認し、[**Save**](保存) をクリックします。

[Continuous Optimizations] に含まれるインスタンスは、トグルの下に一覧表示されます。インスタンスを除外するには、その行の右側にあるマイナス (**-**) ボタンをクリックし、[**Save**] をクリックします。

{{< img src="database_monitoring/database_optimization_continuous_optimizations_toggle.png" alt="Bits Database Optimization の設定パネル。[Continuous Optimizations] のトグルと、対象のデータベースインスタンスおよびそのタグの一覧が表示されています。" style="width:100%;">}}

[Continuous Optimizations] が有効になると、Bits Database Optimization は、データベースインスタンスあたり月間 50 個の異なるクエリという制限に達するまで、対象インスタンスから該当するクエリを継続的に選択します。クエリは合計実行時間によって優先順位が付けられます。

分析された各クエリは、最適化が見つからなかった場合でも、この制限にカウントされます。クエリが一度分析されると、同じ月内に再度分析されることはありません。制限は UTC(協定世界時) で毎月初めにリセットされます。

Bits Database Optimization の料金は、AI クレジットに基づいて設定されます。詳細については、[AI クレジットの料金ページ][5]を参照します。

## SQL Server {#sql-server}

### 要件 {#requirements}

[前提条件](#prerequisites)に加え、SQL Server には以下が必要です: 

- **スキーマコレクション** が各 SQL Server インスタンスで有効になっていること。SQL Server では、スキーマコレクションはデフォルトでオフになっています。インスタンス構成で `collect_schemas.enabled: true` を設定します。[データベーススキーマの探索][8]を参照します。
- **継続的な最適化**が有効になっていること。[継続的な最適化の有効化](#enable-continuous-optimizations)を参照します。SQL Server 向けの最適化は、継続的な最適化からのみ提供されます。

継続的な最適化がすでに有効になっている場合、対象となる SQL Server インスタンスは自動的に含まれ、AI クレジットが消費されます。これらを除外するには、[**Configure**] パネルで対象インスタンスの一覧から削除します。

### 推奨{#recommended}

- **Datadog Agent 7.86 以降。**Agent をアップグレードすると、Bits Database Optimization が SQL Server 向けにより高品質な最適化を生成できるようになります。

### 制限事項{#limitations}

- SQL Server では、自動プルリクエストは利用できません。
- 一時テーブルまたはテーブル変数を使用するクエリは分析されません。

## 最適化の表示 {#viewing-optimizations}

### クエリリスト {#query-list}

[Database Monitoring > Queries][3] 画面では、最適化が可能なクエリの [Status](ステータス) 列に AI アイコンが表示されます。アイコンにカーソルを合わせると最適化の概要が表示され、アイコンをクリックすると [Optimization](最適化) パネルが開きます。

最適化タイプでクエリリストをフィルタリングするには、リストの上部にある [**Optimizations**] からオプションを選択します。

{{< img src="database_monitoring/database_optimization_queries.png" alt="最適化が可能なクエリの行に AI アイコンが表示されている、[Queries] 画面の [Status] 列。" style="width:100%;">}}

### [Optimization] パネル {#optimization-panel}

[Optimization] パネルには、クエリの問題の概要、シミュレーションで使用された最適化済みクエリ、[Simulated Performance Impact](シミュレーションによるパフォーマンスへの影響) の可視化が含まれます。

[Simulated Performance Impact] の可視化を調べ、改善に関する詳細を確認します: 
  - 改善の概要(例: 「96.9 倍高速」) にカーソルを合わせると、最適化前後の実行時間、論理読み取り、書き込みアクティビティ(PostgreSQL の場合はダーティブロック、MySQL の場合は書き込みワーク、SQL Server の場合は論理書き込み) が表示されます。この表には、各メトリクスの平均値、中央値、P95、最大値が表示されます。
  - 可視化内の各項目にカーソルを合わせると、詳細が表示されます。

{{< img src="database_monitoring/database_optimization_simulated_performance_impact.png" alt="最適化によって 96.9 倍高速になったクエリを示す、[Simulated Performance Impact] の可視化の例。" style="width:100%;">}}

[**Compare Plans**](プランの比較) をクリックすると、現在の実行プランと最適化された実行プランの並列比較が表示されます: 
  [- **List View**](リストビュー) には、実行プランの操作の階層リストが表示され、各ステップのノードコストと推定行数が示されます。
  [- **Map View**](マップビュー) には、実行プランが視覚的に表示され、異なるメトリクスでプランを比較するオプションがあります。
  [- **Raw**](生データ) には、実行プランの生の出力が表示されます。

{{< img src="database_monitoring/database_optimization_plan_comparison_map_view.png" alt="最適化されたクエリで追加・削除された操作を示す、[Compare Plans] の [Map View]。" style="width:100%;">}}

### プルリクエストの確認 {#review-the-pull-request}

データベースの最適化修正に関する PR を確認するには、[**Review PR by Bits AI**](Bits AI による PR の確認) を選択します。GitHub の PR は、シミュレーション結果を含む説明が事前に入力された状態で開きます。

<div class="alert alert-info">自動プルリクエストには、クエリを発行するサービスに APM(アプリケーションパフォーマンスモニタリング) が設定され、Datadog 組織に GitHub リポジトリがリンクされている必要があります。</div>

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/database_monitoring/architecture/
[2]: /ja/database_monitoring/connect_dbm_and_apm/
[3]: https://app.datadoghq.com/databases/queries
[4]: /ja/monitors/configuration/?tab=evaluateddata
[5]: https://www.datadoghq.com/pricing/?product=ai-credits#products
[6]: /ja/bits_ai/
[7]: https://app.datadoghq.com/databases/optimizations
[8]: /ja/database_monitoring/schema_explorer/