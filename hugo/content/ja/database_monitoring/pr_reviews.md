---
description: Database Monitoring のクエリメトリクスを使用して、GitHub プルリクエスト内のリスクのあるデータベースクエリやスキーマの変更を検知します。
further_reading:
- link: /database_monitoring/
  tag: ドキュメント
  text: Database Monitoring
- link: /database_monitoring/database_monitoring_workbench/
  tag: ドキュメント
  text: Database Monitoring Workbench
- link: /database_monitoring/query_metrics/
  tag: ドキュメント
  text: クエリメトリクスの調査
- link: /source_code/pr-comments/
  tag: ドキュメント
  text: ソースコード連携のPRコメント
title: Database Monitoring PR Reviews
---
{{< callout url="#" btn_hidden="true" header="プレビューに参加" >}}
Database Monitoring PR Reviews は現在プレビュー版です。アクセスをリクエストするには、Datadog アカウントチームにお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

Database Monitoring PR Reviews は、本番環境のコンテキストをコードレビューに取り入れるため、デプロイ後ではなくマージ前に予期せぬ問題を検知できます。

GitHub プルリクエストでデータベースクエリやスキーマが変更されると、Datadog はその変更を [Database Monitoring][1] が本番環境で観測している内容と照らし合わせてチェックします。作成者とレビュアーは、ツールを切り替えたり推測に頼ったりすることなく、作業中の場所で影響を確認できます。

PR Reviews を使用すると、次のことができます。

- 変更されたクエリがどれだけの本番トラフィックを処理しているかをマージ前に確認できます
- ライブクエリがまだ参照しているテーブルやカラムを削除または名前変更するマイグレーションを検知できます
- 新規または変更された Postgres クエリについて、インデックスとクエリの最適化案を取得できます
- [Workbench][2] インスタンスでマイグレーションと新しいクエリをテストし、マージ前に実行エラー、動作しなくなるクエリ、実行プランの変更を検知できます

## 要件 {#requirements}

- [Database Monitoring][1] によって監視されているデータベース。
- レビュー対象のリポジトリにインストールされ、プルリクエストへのアクセス権が付与された [GitHub integration][3]。[Source code management][4] を参照します。
- 組織で Database Monitoring PR Reviews が有効になっていること。アクセスをリクエストするには、このページの上部にある連絡先情報を使用します。
- [影響分析](#impact-analysis)には、[schema collection][5] が有効な Postgres データベースと、[Workbench][2] へのアクセス権が必要です。

## 仕組み{#how-it-works}

プルリクエストを開くか更新すると、Datadogは差分を読み取り、データベースの変更を検索します。

1. **クエリを検出する**Datadog は、`.sql`ファイル内の SQL、文字列リテラルやヒアドキュメント内の SQL、ORM やクエリビルダーのコード内の SQL を検出します。ORM コードについては、AI を使用してそのコードが生成する SQL を再構築します。
2. **クエリを本番環境と照合する**Datadog は各クエリを正規化し、過去 24 時間に Database Monitoring が観測したクエリと照合します。照合されたクエリには、実行回数やデータベース負荷の割合など、本番環境でのエビデンスが含まれます。
3. **リスクの高いスキーマ変更を検出する**SQL ファイルや SQL 文字列で、Datadog はテーブルやカラムを削除または名前変更するステートメントを探し、そのオブジェクトを依然として参照している本番環境のクエリを検出します。
4. **調査結果を報告する**Datadog は、本番環境でのエビデンスがある、または重要度が中程度以上の各調査結果に対して、インラインコメントを投稿します。本番環境でのエビデンスがない重要度の低い調査結果は投稿されません。

<div class="alert alert-info">Datadog は、マイグレーションの適用処理のみを分析します。ロールバックコード (例: <code>down</code> メソッドや <code>-- migrate:down</code> セクション）や、次のような名前のファイルは <code>*.down.sql</code> スキップされます。</div>

## チェック内容 {#what-it-checks}

### 本番環境のクエリの変更 {#production-query-changes}

Datadog は、本番環境で実行されるクエリを変更または削除するプルリクエストにフラグを立てます。インラインコメントには、変更前後のクエリと、そのクエリの本番環境でのフットプリントが表示されます: 

| フィールド | 説明 |
| ----- | ----------- |
| **1日あたりの実行数** | クエリの1日あたりの平均実行数。|
| **平均実行時間** | クエリの平均実行時間。|
| **クエリトラフィックの割合** | データベースにおける全クエリ実行数に対する当該クエリの割合。|
| **DB ワークロードの割合** | データベースの総実行時間に占める当該クエリの割合。|
| **Database Monitoring で表示** | Database Monitoring 内のクエリへのリンク。|

重大度は、データベースワークロードにおけるクエリの割合によって異なります: 

| DB ワークロードの割合 | 重大度 |
| -------------------- | -------- |
| 5% 以上 | 高 |
| 0.5% から 5% | 中 |
| 0.5% 未満、または不明 | 低 |

### 稼働中のクエリを動作不能にするスキーマ変更 {#schema-changes-that-break-live-queries}

Datadog は、過去 24 時間以内に本番環境のクエリが参照したテーブルやカラムを削除または名前変更するマイグレーションにフラグを立てます。例えば、プルリクエストで以下のマイグレーションが追加された場合: 

{{< code-block lang="sql" >}}
ALTER TABLE orders DROP COLUMN legacy_status;
{{< /code-block >}}

別のサービスが本番環境でまだこのクエリを実行しています: 

{{< code-block lang="sql" >}}
SELECT id, total, legacy_status
FROM orders
WHERE customer_id = $1;
{{< /code-block >}}

マイグレーションの実行後、`orders.legacy_status`が存在しなくなるため、クエリは失敗します。Datadog は `DROP COLUMN` 行にコメントし、まだ `orders.legacy_status` を読み取っているクエリを、実行回数、最後に確認された日時、Database Monitoring へのリンクとともにリストアップします。影響を受けるクエリが 4 つを超える場合、コメントには影響の大きい 3 つがリストされ、残りは要約されます。

{{< img src="database_monitoring/pr_reviews/schema-change-comment.png" alt="order_item.quantity カラムを削除するマイグレーションに対する Datadog のコメント。影響を受けるクエリを実行回数、最後に確認された日時、Workbench の結果とともにリストアップしています。" style="width:100%;" >}}

Datadog は、コード内の SQL ファイルおよび SQL 文字列に含まれる以下のステートメントを検出します: 

- `DROP TABLE`
- `ALTER TABLE ... DROP COLUMN`
- `ALTER TABLE ... RENAME TO`
- `ALTER TABLE ... RENAME COLUMN`


<div class="alert alert-info">Datadog は、次のような ORM マイグレーションメソッドをレビューしません <code>remove_column</code> または <code>rename_table</code>.</div>

### クエリの最適化{#query-optimizations}

Datadog は、新規および変更された Postgres クエリを Database Monitoring のクエリ最適化ツールで実行し、特定された問題に対する修正案をコメントします: 

| 提案 | Datadog がフラグを立てるもの |
| ---------- | ------------------ |
| **インデックスの欠落** | クエリに、フィルタやソートをサポートするインデックスがありません。コメントには、追加すべき`CREATE INDEX`ステートメントと、そのインデックスが他に何件のクエリに役立つかが含まれます。|
| **`SELECT *`** | クエリがすべてのカラムを選択しています。可能な場合、コメントにはカラム名を指定する書き換え案が含まれます。|

### 影響分析{#impact-analysis}

[Database Monitoring Workbench][2] を有効にすると、Datadog は Database Monitoring が収集したスキーマと統計から構築された一時的な Postgres インスタンスに対して変更を実行し、以下を評価できます: 

| 変更 | Datadog の動作 | コメントの内容 |
| ------ | --------------------- | ---------------------- |
オブジェクトを削除または名前変更する| **マイグレーション** (生の SQL) | 変更されたステートメントを Workbench インスタンスに適用し、影響を受けるテーブルを使用する本番環境のクエリを再実行します。| プラン、インデックスの使用状況、実行時間、または論理読み取り数が変化したクエリ。|
| **マイグレーション**が失敗する場合 | 変更されたステートメントを Workbench インスタンスに適用します。| Postgres が返したエラー。|
| **マイグレーション**によって本番環境のクエリが失敗する場合 | 変更されたステートメントを適用し、影響を受けるテーブルを使用する本番環境のクエリを再実行します。| 失敗したクエリとその理由。|
| **新しいクエリ**: Postgres の `SELECT`、`INSERT`、`UPDATE`、または `DELETE` ステートメント | 同じテーブルに対する本番ワークロードと並行して、Workbench インスタンス上でクエリを実行します。| 実行時間の中央値と p95、論理読み取り数の中央値、使用されたインデックス、およびクエリプランの概要。 |

<div class="alert alert-info">
<p>存在しない関数や合成行での制約違反など、Workbench が再現しないオブジェクトやデータに起因する失敗は報告されません。</p>
<p>Workbench は以下のみをリプレイします <code>CREATE</code>,<code>ALTER</code>,<code>DROP</code>、および <code>RENAME</code> ステートメント、および <code>SET search_path</code>。移行に含まれるデータ変更ステートメントや手続き型ステートメントは一切リプレイしません。</p>
</div>

## 制限事項{#limitations}

| 制限事項| 詳細|
| ---------- | ------- |
| **GitHub のみサポートされています** | GitLab、Azure DevOps、Bitbucket 上のプルリクエストはレビューされません。|
| **根拠を提示するには、クエリが監視対象のデータベースで実行されている必要があります** | 根拠は、過去 24 時間の Database Monitoring データから取得されます。過去 24 時間より前に実行されたクエリや、Database Monitoring の監視対象外のデータベースで実行されたクエリは、照合されません。|
| **最適化および影響分析は Postgres のみをサポートしています** | その他のデータベースエンジンは、これらの機能ではサポートされていません。|
| **テストファイルおよび生成されたファイルはレビューされません** | テストファイル内のクエリはアプリケーションが実際に実行するクエリを反映しておらず、生成されたコードはその元となるコードと重複するため、Datadog ではどちらもスキップされます。|
| **一部の言語のみサポートされています** | Datadog は Python、Go、JavaScript、TypeScript、Ruby、Java、Kotlin、Rust、PHP、C#、Elixir、SQL をレビューします。その他の言語のファイルはスキップされます。|
| **移行レビューには SQL が必要です** | スキーマの破壊的変更は、ORM 移行メソッドではなく、SQL ファイルおよび SQL 文字列内で検出されます。Workbench は、migrations ディレクトリ内の SQL ファイルからの移行のみを実行します。|
| **再構築された SQL は近似的なもの** | ORM コードから再構築された SQL は、アプリケーションが送信する実際のステートメントと完全には一致しない場合があるため、変更された一部のクエリが本番環境のクエリと照合されません。|

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/database_monitoring/
[2]: /ja/database_monitoring/database_monitoring_workbench/
[3]: /ja/integrations/github/
[4]: /ja/source_code/source-code-management/
[5]: /ja/database_monitoring/schema_explorer/