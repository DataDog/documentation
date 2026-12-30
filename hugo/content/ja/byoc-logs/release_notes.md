---
description: datadog/cloudprem Helm チャートにバンドルされている BYOC for Logs バイナリのバージョンごとの変更点。
disable_toc: false
further_reading:
- link: /byoc-logs/operate/updates/
  tag: ドキュメント
  text: BYOC for Logs のアップデート計画
- link: /byoc-logs/install/
  tag: ドキュメント
  text: BYOC for Logs のインストール
- link: /byoc-logs/operate/troubleshooting/
  tag: ドキュメント
  text: BYOC for Logs のトラブルシューティング
title: BYOC for Logs リリースノート
---
## 概要 {#overview}

このページでは、Docker イメージとして配布され、`datadog/cloudprem` Helm チャートにバンドルされている **BYOC (Bring Your Own Cloud) for Logs バイナリ** のリリースを追跡します。新機能や修正はバイナリで提供され、チャートはそれらをデプロイ用にパッケージ化します。

### インストールされているバイナリのバージョンを確認する {#check-your-installed-binary-version}

BYOC ポッドの `image` フィールドを確認します: 

```shell
kubectl get pods -n <BYOC_LOGS_NAMESPACE> \
  -o jsonpath='{range .items[*]}{.spec.containers[*].image}{"\n"}{end}' \
  | sort -u
```

イメージタグ(例: `:v0.1.26`)がバイナリのバージョンです。Helm チャートにバンドルされているバイナリのバージョンを確認するには、次のコマンドを実行します: 

```shell
helm show chart datadog/cloudprem --version <CHART_VERSION> | grep appVersion
```

### アップグレード {#upgrade}

バイナリのアップグレードは、Helmチャートを通じて提供されます。使用するプラットフォームのチャートアップグレードコマンドについては、[BYOC for Logs のインストール][1]を参照します。

## リリース {#releases}

### v0.1.38 — 2026-12-15 {#v0138-2026-12-15}

*チャートにバンドル: `0.7.1`.*

#### 変更点 {#changed}

<div class="alert alert-warning">
<strong>破壊的変更(Azure)</strong>: インライン <code>AZURE_FEDERATED_TOKEN</code> のサポートを廃止し(代わりに <code>AZURE_FEDERATED_TOKEN_FILE</code> を使用)、Azure CLI 認証には <code>AZURE_CREDENTIAL_KIND=azurecli</code> の設定が必要です。いずれかの方法を使用している場合は、アップグレード前に設定を更新します。
</div>

- 24 時間後に発生する AKS Workload Identity トークンの期限切れを修正し、Azure Blob Storage のアップロード整合性チェックを追加します。
- 検索応答時間とオブジェクトストレージの読み取りリクエストを削減する新しいサーチャーキャッシュレイヤーを導入します。既存のキャッシュサイズ設定は引き続き使用できます。
- クエリ許可制御を通じて、同時負荷下でのサーチャーのメモリ管理と安定性を向上させます。
- キャッシュされていない読み取りの上限をデフォルトでスプリットあたり2,000リクエストに設定し、負荷の高いクエリからサーチャーとオブジェクトストレージを保護します。`QW_SPLIT_SEARCH_MAX_NUM_STORAGE_REQUESTS` でこの制限を設定します。
- トラフィックの急増時や再起動時のインジェストの安定性とコンパクターの負荷分散を改善します。
- ログ解析、属性のリマッピング、ルーティングフィルターにおけるエッジケースを修正します。

#### Helm チャートの変更点 {#helm-chart-changes}

- オプションの `indexer.indexingMode: dedicated` 設定(デフォルトは `standard`)を追加し、オートスケールされるインデクサー群が負荷の変化に迅速に対応して、オブジェクトストレージとコンパクションのコストを削減できるようにします。
- `autoscaling.enabled` が設定されている場合、デフォルトのインデクサーとコンパクターの HPA スケーリングポリシーを調整し、より迅速にスケールアップ・スケールダウンできるようにします。
- Observability Pipelines ワーカーからの AZ 間トラフィックを削減するため、オプションの `indexer.serviceTrafficDistribution`(デフォルトでは無効)を追加します。Kubernetes 1.34 以降(または `PreferSameTrafficDistribution` フィーチャーゲートが有効な 1.33)では `PreferSameZone` を、Kubernetes 1.31 および 1.32 では `PreferClose` を使用します。

### v0.1.37 — 2026-11-24 {#v0137-2026-11-24}

*チャートにバンドル: `0.7.0`.*

#### 変更点 {#changed-1}

- サーチャーのメモリ制限を適用することで、負荷の高い検索中に発生するメモリ不足による再起動を減らします。
- 新たにインデックスされたデータで、長い ID や URL を検索可能にします。トークンは 1024 バイトに切り詰められます。より長い値にはプレフィックスクエリを使用します。
- **クエリの動作変更**: 255 バイト以上の属性値は、`@attr:*` の存在クエリ、ターム集計、ソート、範囲クエリから除外されます。
- 明示的に選択されない限り、スパンインデックスをログ検索から除外します。
- 空またはnullのオブジェクトフィールドによって引き起こされるドキュメントの拒否を防ぎます。
- デフォルトで、リクエストボディを解凍前は 10 MiB、解凍後は 256 MiB に制限することで、インジェストのメモリを保護します。サイズ超過のリクエストは HTTP `413` を返します。
- インデックスが削除されて再作成された後も、保持設定を正しく適用します。
- 検索時のメモリ負荷を診断するためのメトリクスを追加します。`tokio_worker_busy_ratio`を削除します。

#### Helm チャートの変更点 {#helm-chart-changes-1}

<div class="alert alert-warning">
<strong>破壊的変更</strong>:  <code>6xlarge</code> および <code>8xlarge</code> のインデクサーサイズを削除します。アップグレード前に、サポートされているインデクサーサイズを選択します。
</div>

- メモリ不足による再起動のリスクを軽減するため、デフォルトの[インデクサー WAL メモリバジェット][2]を調整します。
- 標準のインデクサーポッドを割り当てられたリソース内に収めるため、CPU 制限を追加します。明示的な `indexer.resources` のオーバーライドは変更されません。
- デフォルトのログクラスタリングを更新し、`source` が存在しない場合もサービスを区別できるようにします。

### v0.1.36 — 2026-11-03 {#v0136-2026-11-03}

*チャートにバンドル: `0.6.0`。*

#### 変更点 {#changed-2}

- ワイルドカード検索中の過剰なメモリ使用からサーチャーを保護し、複数値フィールドのフィルター処理を効率化します。
- インデックス作成時のメモリ保持量とログ処理のオーバーヘッドを削減します。
- 予期しないインデクサーの再起動後に、直近に受信確認されたログが失われるのを防ぎ、インジェストの信頼性を向上させます。

#### Helm チャートの変更点 {#helm-chart-changes-2}

<div class="alert alert-warning">
<strong>破壊的変更</strong>: デフォルト値を <code>indexer.podManagementPolicy</code> に設定し <code>Parallel</code>、スケールアウト時にインデクサーが 1 つずつではなく同時に起動するようにします。Kubernetes では、既存の StatefulSet のこのフィールドを変更できません。アップグレード前に、 <code>indexer.podManagementPolicy: OrderedReady</code> 現在のポリシーを維持するよう設定するか、<a href="https://github.com/DataDog/helm-charts/tree/main/charts/cloudprem#upgrading-indexers-to-parallel">「インデクサーを <code>Parallel</code></a>.
</div>

- `config.gossip_protocol_version: 1` を使用して、ゴシップメッセージの圧縮をデフォルトで有効にします。いずれかのノードで v0.1.33 より古いバイナリバージョンが実行されている場合は、すべてのノードで v0.1.33 以降が実行されるまで `config.gossip_protocol_version: 0` を維持します。その後、`1` に設定します。

### v0.1.35 — 2026-10-20 {#v0135-2026-10-20}

*チャートにバンドル: `0.5.6`.*

#### 変更点 {#changed-3}

- 信頼されたルート認証局を更新し、信頼されたルートから `emSign ECC Root CA - G3` を削除します。

#### Helm チャートの変更点 {#helm-chart-changes-3}

- 設定されている場合は `config.cluster_id` を使用して、`QW_CLUSTER_ID` をすべての BYOC ポッドにエクスポートします。
- `host.name` の代わりに、Kubernetes ノード名を `kube_node` OpenTelemetry リソース属性として報告します。デフォルトの EC2 ノード名は VPC 内でのみ一意であるため、`host.name` として報告すると、BYOC テレメトリが無関係なホストに関連付けられる可能性があります。

### v0.1.34 — 2026-09-23 {#v0134-2026-09-23}

*チャートに同梱: `0.5.5`。*

#### 変更点 {#changed-4}

- ローリングアップデートやスケールダウン中のインデクサーのデコミッションを高速化します。
- 他の検索よりもモニタークエリを優先し、クエリフィルターをキャッシュすることで、変動する時間枠でもモニターをより高速に実行できるようにします。
- `field:*` 存在クエリを最大 10 倍高速化し、ターム集計とヒストグラム集計のパフォーマンスを向上させます。
- 数値ヒストグラムのグループ化クエリのサポートを追加します。
- リクエストのタイムアウト、再試行、認証情報のキャッシュにより、Google Cloud Storage の信頼性を向上させます。
- 組み込みの Web UI を削除します。

#### Helm チャートの変更 {#helm-chart-changes-4}

- デフォルトでアベイラビリティゾーンを考慮したスケジューリングを有効にし、すべての Kubernetes バージョンでポッドのラベルからアベイラビリティゾーンを設定します。
- デフォルトでインデクサーに `QW_ENABLE_IN_MEMORY_INDEXING=true` を設定し、`indexer.resources` が設定されていない限り、`indexer.podSize` に基づいて `QW_INDEXING_MAX_WRITE_THROUGHPUT` を設定します。`indexer.extraEnv` または `environment` の値が優先されます。
- チャート `0.5.5` の負荷推定設定を修正します: デフォルトでサーチャーに `QW_DISABLE_LOAD_ESTIMATION=true` を設定し、インデクサーのデフォルト設定から削除します。これにより、負荷時の検索レイテンシを改善するために検索負荷推定が無効になりますが、インデクサーでこの変数を設定しても効果はありませんでした。`searcher.extraEnv` または `environment` に明示的に指定した値が優先されます。
- スタートアッププローブにレディネスエンドポイントを使用し、デフォルトのレディネスプローブを削除し、ライブネスプローブのタイムアウトを 5 秒に設定します。
- コンパクターの終了猶予期間を 300 秒に延長します。

### v0.1.33 — 2026-08-18 {#v0133-2026-08-18}

*チャートに同梱: `0.5.2`。*
*Observability Pipelines Worker で検証済み: `2.20.x`。*

#### 変更点 {#changed-5}

- 類似したログをグループ化し、ストレージ使用量を 10%～20% 削減するドキュメントクラスタリングを追加します。ドキュメントクラスタリングを無効にするには、`QW_DISABLE_DOCS_CLUSTERING=true` を設定します。
- フラット属性によるグループ化クエリのサポートを追加します。
- システムリソース使用量、デコミッション、S3 PUT の失敗、WAL 使用量、メタストア容量、分割検索の結果に関する運用メトリクスを追加します。

#### Helm チャートの変更 {#helm-chart-changes-5}

- **破壊的変更**: `medium` ポッドサイズを削除します。`indexer.podSize` と `searcher.podSize` は、`large`、`xlarge`、`2xlarge`、`4xlarge`、`6xlarge`、`8xlarge` を受け付けます。
- ノードの予約とアドオンを考慮して、ポッドサイズごとの CPU とメモリの要求量と制限値を調整します。これにより、キャッシュ、取り込みキュー、および同時分割検索がそれに応じて再スケーリングされます。
- `config.docs_clustering` を使用して、ドキュメントクラスタリングをデフォルトで有効にします。
- インデクサーとスタンドアロンコンパクターのデコミッションのタイムアウトを、各ワークロードの `terminationGracePeriodSeconds` の 90% に設定します。
- デフォルトのメタストアの `PodDisruptionBudget` とグローバル DNS の `ndots: 1` 設定を追加します。
- インデクサー HPA の CPU ターゲットを 70% に引き下げ、スケールアップの安定化ウィンドウを削除して、負荷に応じてインデクサーがスケールアウトするようにします。

### v0.1.32 — 2026-07-21 {#v0132-2026-07-21}

*チャートに同梱: `0.4.6`。*
*Observability Pipelines Worker で検証済み: `2.20.0` (`datadog/observability-pipelines-worker` Helm チャート `2.20.0`)。*

#### 変更点 {#changed-6}

- 検索と分析の読み取りパス向けに、オプトインの PostgreSQL メタストア読み取りレプリカのサポートを追加します。
- インデクサーノード外でマージ処理を実行するための、オプトインのスタンドアロンコンパクターサービスを追加します。
- S3 クライアントの DNS 解決をキャッシュすることで、S3 の DNS ルックアップの頻発を抑えます。
- アクターの再起動とメタストアの過負荷応答後のコントロールプレーンの安定性を向上させます。

#### Helm チャートの変更 {#helm-chart-changes-6}

- ライターとは独立してメタストアの読み取りをスケーリングできる読み取り専用メタストアレプリカプールをデプロイするための `metastore_ro` の値を追加します。
- インデクサーノードの代わりに専用ワーカーでコンパクションを実行するための `enableStandaloneCompactors` を追加します。
- `QW_DISABLE_INGEST_V1=true` により ingest v1 をデフォルトで無効にしますが、`environment` で上書きできます。
- `datadog.byocTelemetry.enabled` が有効な場合、BYOC サービスのトレースを Datadog テレメトリインテークにルーティングします。
- ライブネスおよびスタートアッププローブに専用の `health` ポートを使用します。

### v0.1.31 — 2026-07-08 {#v0131-2026-07-08}

*チャートに同梱: `0.4.5`。*

#### 変更点 {#changed-7}

- raw フィールドの単一トークンのフレーズプレフィックスクエリを修正し、`match_phrase_prefix` 検索で、`max_expansions` によって上限を設けられることなく、一致するすべてのプレフィックス語を返すようにします。
- 時間範囲を指定した選択性の高いタームクエリの交差処理を最大 3 倍高速化します。

#### Helm チャートの変更 {#helm-chart-changes-7}

- インデクサーとサーチャーの永続ボリューム用に Kubernetes `VolumeAttributesClass` リソースをプロビジョニングするための `indexer.volumeAttributesClass` と `searcher.volumeAttributesClass` の値を追加します。これらの値を使用して、IOPS やスループットなどのボリューム属性を調整します。この機能はデフォルトで無効であり、Kubernetes 1.31 以降が必要で、有効にする場合は `driverName` も必要です。
- ポッド名ではなくポッド IP から `KUBERNETES_POD_IP` を設定することで、Kubernetes のアドバタイズアドレスを修正します。
- Kubernetes API へのアクセスを必要としないポッドでトークンが露出するリスクを減らすため、デフォルトで `serviceAccount.automountServiceAccountToken` を無効にします。
- 多層防御を強化するため、すべてのワークロードでデフォルトで `securityContext.readOnlyRootFilesystem` を有効にします。

### v0.1.30 — 2026-06-30 {#v0130-2026-06-30}

*チャートに同梱: `0.4.3`。*

#### 変更点 {#changed-8}

- ネストされた日付ヒストグラムクエリの検索 CPU 時間を最大 20% 削減し、7 日間のウィンドウで最大の効果が得られます。
- CloudPrem コンポーネントの生存確認と準備状況確認用に、ポート `7284` で専用のヘルスチェックリスナーを追加します。

#### Helm チャートの変更 {#helm-chart-changes-8}

- すべての CloudPrem コンポーネントに適用され、既存のコンポーネントごとの `extraVolumes` と `extraVolumeMounts` にマージされるグローバルな `volumes` と `volumeMounts` の値を追加します。
- コンポーネントごとの制約と統合されるグローバルな `topologySpreadConstraints` のサポートを追加し、CloudPrem ワークロードのポッドをトポロジードメイン間に分散させます。
- CloudPrem サービスと AWS ALB の内部イングレスのヘルスチェックを更新し、専用のヘルスエンドポイントを使用するようにします。

### v0.1.29 — 2026-06-05 {#v0129-2026-06-05}

*チャートに同梱: `0.4.2`。*

#### 変更点{#changed-9}

- 一般的なログ分析クエリの実行が高速化され、範囲クエリは 2 倍、カーディナリティ集計は 1.6 倍、範囲クエリとの交差は最大 6 倍高速化されます。
- `field:*` フィルタを存在クエリとして扱い、パーセンタイル集計によるソートを修正します。
- Google Cloud Storage へのアップロード時のメモリ使用量を削減し、インデックス作成の安定性を向上させました。

#### Helm チャートの変更{#helm-chart-changes-9}

- `datadog.byocTelemetry.enabled` を使用して BYOC サービスのテレメトリをデフォルトで有効にしますが、エクスポートされるのは BYOC サービスのログとメトリクスのみで、顧客が取り込んだログ、メトリクス、トレースはエクスポートされません。
- `cloudprem.index.retention` を非推奨として無視し、`CP_RETENTION_PERIOD` を設定しなくなります。

### v0.1.26 — 2026-05-05 {#v0126-2026-05-05}

*チャートに同梱: `0.4.0`。*

#### 変更点{#changed-10}

- サブ集計による順序付けを伴うターム集計が最大 4 倍、カーディナリティ集計が最大 1.5 倍高速化されました。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/byoc-logs/install/
[2]: https://github.com/DataDog/helm-charts/blob/main/charts/cloudprem/CHANGELOG.md#070