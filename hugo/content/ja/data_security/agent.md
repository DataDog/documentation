---
aliases:
- /ja/agent/security/
description: Datadog Agent のセキュリティ対策
further_reading:
- link: /data_security/
  tag: ドキュメント
  text: Datadog に送信されるデータの主要カテゴリを確認する
title: Agent のデータセキュリティ
---
<div class="alert alert-info">このページでは、Datadog に送信されるデータのセキュリティについて説明します。クラウドおよびアプリケーションのセキュリティ製品や機能をお探しの場合は、<a href="/security/" target="_blank">Security</a> のセクションを参照してください。</div>

ローカルにインストールされた [Agent][1] を使用して、または [HTTP API][2] を通じて Datadog サービスにデータを送信できます。Datadog の使用に Datadog Agent の使用は必須ではありませんが、大多数のお客様が Agent を利用しています。この記事では、お客様の環境を安全に保つために利用できる主なセキュリティ機能について説明します。

## Agent のディストリビューション{#agent-distribution}

Agent の公式リポジトリおよびバイナリパッケージには署名が施されています。以下の公開鍵のいずれかと署名を照合し、ディストリビューションチャンネルを検証します。

- Linux DEB パッケージおよびリポジトリメタデータ:
  - [D18886567EABAD8B2D2526900D826EB906462314][18]
  - [5F1E256061D813B125E156E8E6266D4AC0962C7D][15]
  - [D75CEA17048B9ACBF186794B32637D44F14F620E][4]
  - [A2923DFF56EDA6E76E55E492D3A80E30382E94DE][3]
- Linux RPM パッケージおよびリポジトリメタデータ:
  - [2416A37757B1BB0268B3634B52AFC5994F09D16B][17]
  - [7408BFD56BC5BF0C361AAAE85D88EEA3B01082D3][16]
  - [C6559B690CA882F023BDF3F63F4D1729FD4BF915][5]
  - [A4C0B90D7443CF6E4E8AA341F1068E14E09422B3][6]
- MacOS PKG:
  - Apple 証明書のフィンガープリント `FDD2ADF623EA75E62C6DC6DBFBA7520CA549AB7314E660D78B0E3DCCF15B2FBA`

Debian および Ubuntu では、`datadog-agent` パッケージは `datadog-signing-keys` パッケージにソフト依存しており、これにより上記の鍵が APT によって信頼されるようになります。パッケージを更新し続けることにより、最新の署名キーがシステム上に確実に存在するようになります。

### Windows MSI{#windows-msi}

Windows で Datadog Agent インストーラーファイルの署名を検証するには、`Get-AuthenticodeSignature` の出力を `FormatList` (`fl`) にパイプし、以下を確認します。
- ステータスが有効であること
- 証明書が `Datadog, Inc` によって署名されていること
- 発行者が `DigiCert` であること

たとえば、`ddagent-cli-7.49.1.msi` という名前の .msi ファイルを検証するには、次のようにします。
{{< code-block lang="powershell" >}}
Get-AuthenticodeSignature ddagent-cli-7.49.1.msi | fl
{{< /code-block >}}

コマンドの出力が `A certificate chain could not be built to a trusted root authority` である場合、マシンに DigiCert ルート CA の更新が必要な可能性があります。

## 情報セキュリティ{#information-security}

Datadog Agent は、デフォルトで TLS 暗号化された TCP コネクションを介して Datadog にデータを送信します。バージョン 6 以降、Agent は Datadog へのコネクション確立時に最小 TLS バージョンを強制するように構成できます。強力な暗号化の使用が必要な場合 (たとえば、PCI 要件を満たすため)、Agent v6/7 を使用し、Agent の構成ファイルで `min_tls_version: 'tlsv1.2'` を設定します。Agent 6.39.0/7.39.0 未満の場合は、代わりに `force_tls_12: true` を設定します。

## ネットワークとプロキシ{#networking-and-proxying}

Datadog は SaaS 製品です。監視データを送信するには、ネットワークからパブリックインターネットへのアウトバウンドコネクションを確立する必要があります。トラフィックは、デフォルトで TLS 暗号化された TCP コネクションを介して、常に Agent から Datadog に向けて開始されます。Datadog から Agent に対してセッションが開始されることはありません。必要な Datadog ドメインとポートを許可リストに登録するためのファイアウォールの構成について詳しくは、Agent の『[ネットワーク][7]』ページを参照してください。さらに、パブリックインターネットに直接接続できないホストや、アウトバウンドトラフィックが制限されているホストを監視する場合は、[プロキシ][8]から監視データを送信することを検討してください。

## Agent ログの難読化{#agent-logs-obfuscation}

Datadog Agent は、必要に応じて『[Agent のトラブルシューティング][9]』をサポートするためにローカルログを生成します。安全対策として、これらのローカルログは、認証情報 (例: API キー、パスワード、トークンに関連するキーワード) を示す可能性のある特定のキーワードやパターンがフィルタリングされ、該当箇所はディスクに書き込まれる前に難読化されます。

## ローカル HTTPS サーバー{#local-https-server}

Agent v6/7 は、実行中の Agent と Agent ツール (例: `datadog-agent` コマンド) 間の通信を容易にするために、ローカル HTTPS API を公開しています。API サーバーにはローカルネットワークインターフェース (`localhost/127.0.0.1`) からのみアクセスでき、認証は Agent を実行しているユーザーのみが読み取り可能なトークンによって強制されます。ローカル HTTPS API への通信は、`localhost` での盗聴を防ぐために転送時に暗号化されます。

## Agent GUI{#agent-gui}

Agent v6/7 にはデフォルトでグラフィカルユーザーインターフェース (GUI) がバンドルされており、デフォルトのウェブブラウザで起動します。GUI は、Agent の構成ファイルを開く権限を含め、適切なユーザー権限を持つユーザーが起動した場合にのみ起動します。GUI にアクセスできるのは、ローカルネットワークインターフェース (`localhost/127.0.0.1`) からのみです。最後に、GUI は GUI サーバーとのすべての通信を認証し、クロスサイトリクエストフォージェリ (CSRF) 攻撃から保護するために使用されるトークンを生成して保存するため、ユーザーの Cookie を有効にする必要があります。GUI は必要に応じて完全に無効にすることもできます。

## Agent セキュリティスキャン{#agent-security-scans}

Datadog の Vulnerability Management プログラムには、コアとなるサポートサービスの能動的なスキャンを含む、サポート用インフラストラクチャーおよびアプリケーションコンポーネントの定期的な評価が含まれています。Datadog Security チームは、設定やソフトウェアの脆弱性を特定するために定期的なスキャンを実行し、Datadog の Vulnerability Management ポリシーに従って発見された問題の修正状況を追跡します。

特に Container Agent に関しては、Datadog は一般提供 (GA) リリースとリリース候補 (RC) リリースの両方に対して、定期的に脆弱性の静的解析を実行します。Datadog Container Agent は、[Docker Agent][10] に記載されているパブリックレジストリで見つけることができ、さらに Datadog Agent のソースコードはオープンソースです。これにより、お客様はそれぞれの要件に合った頻度で、選択したツールを使用して脆弱性スキャンを実施できます。また、Datadog Agent に潜在的な脆弱性がないか監視したいお客様に必要な可視性が提供されます。

Datadog のセキュリティに関するバグを発見したと思われる場合は、『[問題の報告][11]』を参照してください。
特定の CVE のステータスを確認するには、[『公開アーティファクトの脆弱性』ページ][19]を参照してください。詳細については、通常のサポートプロセスを通じて [Datadog サポート][12]にお問い合わせください。Datadog ウェブサイトからサポートチケットを送信する際は、[{{< ui >}}Product type{{< /ui >}}] フィールドを「{{< ui >}}Vulnerability Inquiry on Datadog Product{{< /ui >}}」に設定します。

## 非特権ユーザーとしての実行{#running-as-an-unprivileged-user}

デフォルトでは、Agent は Linux 上では `dd-agent` ユーザー、[Windows][13] 上では `ddagentuser` アカウントとして実行されます。例外は以下のとおりです。

- `system-probe` は Linux 上では `root`、Windows 上では `LOCAL_SYSTEM` として実行されます。
- `process-agent` は Windows 上で `LOCAL_SYSTEM` として実行されます。
- `security-agent` は Linux 上で `root` として実行されます。

## シークレット管理{#secrets-management}

Agent の構成ファイルにシークレットをプレーンテキストで保存することを避ける必要がある場合は、[シークレット管理][14]パッケージを活用できます。このパッケージを使用すると、Agent はユーザーが提供した実行可能ファイルを呼び出してシークレットの取得や復号を処理し、それらを Agent がメモリにロードできます。実行可能ファイルは、お好みのキー管理サービス、認証方法、および継続的インテグレーションのワークフローに合わせて設計できます。

詳細については、[シークレット管理][14]のドキュメントを参照してください。

## テレメトリ収集{#telemetry-collection}

{{< site-region region="gov,gov2" >}}

非政府サイト上の Agent は、Datadog Agent に関する環境、パフォーマンス、および機能の使用状況情報を収集します。Agent が政府サイトを検出した場合、または [Datadog Agent FIPS Proxy][1] が使用されている場合、Agent はこのテレメトリ収集を自動的に無効にします。そのような検出が不可能な場合 (プロキシが使用されている場合など)、Agent のテレメトリは送信されますが、Datadog のインテークで直ちに破棄されます。

このデータが送信されること自体を防ぐには、Datadog は以下の例に示すように、Agent の構成ファイルで `agent_telemetry` 設定を更新して、Agent のテレメトリを明示的に無効にすることを推奨しています。

{{< tabs >}}
{{% tab "datadog.yaml" %}}

```yaml
agent_telemetry:
  enabled: false
```
{{% /tab %}}
{{% tab "環境変数" %}}

```bash
DD_AGENT_TELEMETRY_ENABLED=false
```
{{% /tab %}}
{{< /tabs >}}
[1]: https://docs.datadoghq.com/ja/agent/configuration/fips-compliance?tab=hostorvm&site=gov
{{< /site-region >}}
{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
Datadog は、Datadog Agent に関する環境、パフォーマンス、および機能の使用状況情報を収集する場合があります。これには、Datadog Agent のサポートおよびさらなる改善を目的とした、難読化されたスタックトレースを含む Datadog Agent の診断ログやクラッシュダンプが含まれる場合があります。

以下の例に示すように、Agent の構成ファイルで `agent_telemetry` 設定を更新することで、このテレメトリ収集を無効にできます。
{{< tabs >}}
{{% tab "datadog.yaml" %}}

```yaml
agent_telemetry:
  enabled: false
```
{{% /tab %}}
{{% tab "環境変数" %}}

```bash
DD_AGENT_TELEMETRY_ENABLED=false
```
{{% /tab %}}
{{< /tabs >}}

**テレメトリコンテンツ:**

最新のテレメトリコンテンツを表示するには、次のコマンドを実行します。

```bash
agent diagnose show-metadata agent-telemetry
```

| メタデータ ([ソース][1]) |
| ---------------------- |
| マシン ID             |
| マシン名           |
| OS                     |
| OS バージョン             |
| Agent のバージョン          |

| メトリクス ([ソース][2])                       | 説明                                                                                                            |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **チェック**                                  |                                                                                                                        |
| checks.execution_time                       | ミリ秒単位でのチェックの実行時間                                                                                 |
| checks.metadata_message_oversized           | チェックのメタデータペイロードのサイズ制限を超過した、チェックごとのエラーおよび警告メッセージの数              |
| checks.metadata_message_oversized_bytes     | チェックのメタデータペイロードのサイズ制限を超過した、チェックごとのエラーおよび警告メッセージの元のサイズ (バイト単位)               |
| pymem.inuse                                 | Python インタープリターによって割り当てられたバイト数                                                                    |
| **ログとメトリクス**                        |                                                                                                                        |
| dogstatsd.udp_packets_bytes                 | DogStatsD UDP パケットのバイト数                                                                                            |
| dogstatsd.uds_packets_bytes                 | DogStatsD UDS パケットのバイト数                                                                                            |
| dogstatsd_client.bytes_sent                 | DogStatsD クライアントによって送信された合計バイト数                                                                                  |
| dogstatsd_client.bytes_dropped              | DogStatsD クライアントによって破棄された合計バイト数                                                                               |
| dogstatsd_client.bytes_dropped_queue        | DogStatsD クライアントの送信キューがいっぱいであるために破棄された合計バイト数                                                    |
| dogstatsd_client.bytes_dropped_writer       | DogStatsD クライアントのライターが送信できないために破棄された合計バイト数                                                 |
| logs.auto_multi_line_aggregator_flush       | Agent によって集約された複数行ログの数                                                                       |
| logs.auto_multi_line_default_total_lines    | 自動複数行検出のデフォルトに依存するソースに対して、検出アグリゲーターによって処理されたログ行の合計数           |
| logs.auto_multi_line_default_would_combine  | 自動複数行検出がデフォルトで有効になっていた場合に結合される行数                              |
| logs.auto_multi_line_default_would_truncate | 自動複数行検出がデフォルトで有効になっていた場合に切り捨てられるグループ内の行数                   |
| logs.bytes_missed                           | Agent が消費する前に失われたバイト数の合計 (例: ログローテーション後)                 |
| logs.bytes_sent                             | エンコード前の送信バイト数の合計 (該当する場合)                                                              |
| logs.decoded                                | デコードされたログの合計数                                                                                           |
| logs.dropped                                | 破棄されたログの合計数                                                                                           |
| logs.encoded_bytes_sent                     | エンコード後の送信バイト数の合計 (該当する場合)                                                               |
| logs.http_connectivity_check                | HTTP 接続チェックの回数。ステータス (成功または失敗) でタグ付け                                                |
| logs.http_connectivity_failure              | HTTP 接続チェックの失敗回数。根本原因 (dns、tls、timeout、connection、http_status、other) でタグ付け     |
| logs.http_connectivity_retry_attempt        |  HTTP 接続の再試行回数。ステータス (成功または失敗) でタグ付け                                       |
| logs.restart_attempt                        | ログ Agent の再起動試行回数。ステータスと送信先のトランスポートでタグ付け                                             |
| logs.sender_latency                         | HTTP 送信側のレイテンシー (ミリ秒単位)                                                                                    |
| logs.truncated                              | Agent によって切り捨てられたログの合計数                                                                            |
| logs_destination.destination_workers        | ログ送信先ごとのアクティブな HTTP コネクションの最大数                                                          |
| point.dropped                               | 破棄されたメトリクスの合計数                                                                                        |
| point.sent                                  | 送信されたメトリクスの合計数                                                                                           |
| serializer.metadata_payload_dropped         | ペイロードサイズ制限を超過したために破棄されたメタデータペイロードの数。超過した制限 (圧縮、非圧縮、または両方) でタグ付け|
| serializer.metadata_payload_dropped_bytes   | ペイロードサイズ制限を超過したために破棄されたメタデータペイロードのサイズ (バイト単位)。圧縮サイズまたは非圧縮サイズでタグ付け |
| transactions.input_count                    | 受信トランザクション数                                                                                             |
| transactions.input_bytes                    | 受信トランザクションのペイロードサイズ (バイト)                                                                             |
| transactions.success                        | 成功したトランザクション数                                                                                           |
| transactions.success_bytes                  | 成功したトランザクションのペイロードサイズ (バイト)                                                                          |
| transactions.requeued                       | トランザクションの再キューイング数                                                                                              |
| transactions.retries                        | トランザクションの再試行数                                                                                                |
| transactions.http_errors                    | HTTP コードごとのトランザクション HTTP エラー数                                                                         |
| **データベース**                                |                                                                                                                        |
| oracle.activity_samples_count               | クエリアクティビティの測定でフェッチされた行数 (収集されたアクティビティサンプル数)                              |
| oracle.activity_latency                     | クエリアクティビティの取得にかかった時間 (ミリ秒)                                                                        |
| oracle.statement_metrics                    | データベースメトリクスの取得にかかった時間 (ミリ秒)                                                                      |
| oracle.statement_plan_errors                | 実行計画の取得におけるエラー数                                                                         |
| postgres.collect_activity_snapshot_ms       | アクティビティスナップショットの取得にかかった時間 (ミリ秒)                                                                          |
| postgres.collect_relations_autodiscovery_ms | リレーションを自動検出し収集するのにかかった時間 (ミリ秒)                                                               |
| postgres.collect_statement_samples_ms       | ステートメントサンプルの取得にかかった時間 (ミリ秒)                                                                          |
| postgres.collect_statement_samples_count    | ステートメントサンプル収集のためにフェッチされた合計行数                                                                        |
| postgres.collect_stat_autodiscovery_ms      | Autodiscoveryの統計情報の収集にかかった時間 (ミリ秒)                                                                    |
| postgres.get_new_pg_stat_activity_ms        | `pg_stat_activity` の取得にかかった時間 (ミリ秒)                                                                         |
| postgres.get_new_pg_stat_activity_count     | 収集のためにフェッチされた合計行数`pg_stat_activity`                                                                       |
| postgres.get_active_connections_ms          | アクティブなコネクションの取得にかかった時間 (ミリ秒)                                                                         |
| postgres.get_active_connections_count       | アクティブなコネクションを取得するためにフェッチされた合計行数                                                                           |
| postgres.schema_tables_elapsed_ms           | Postgres スキーマ内のテーブルの収集にかかった時間                                                                              |
| postgres.schema_tables_count                | Postgres スキーマ内のテーブル総数                                                                                        |
| **API**                                     |                                                                                                                        |
| api_server.request_duration_seconds         | CLI コマンドの実行パフォーマンス (実行された場合)                                                                       |
| **構成**                           |                                                                                                                        |
| config.schema_violations                    | 構成スキーマに一致しない `datadog.yaml` または `system-probe.yaml` の設定数。構成ファイル、設定名、設定元 (構成ファイルや環境変数など)、インストール方法、エラーの種類でタグ付け構成された値は収集されません。|
| **イベント**                                  |                                                                                                                        |
| agent_bsod                                  | Agent 関連の BSOD (Blue Screen of Death) データ (BugCheck コード、関連する 4 つの引数、シンボル化されていないクラッシュ時のコールスタックを含む) |
| **サービス検出**                       |                                                                                                                        |
| service_discovery.discovered_services       | Agent のサービス検出機能によって検出されたサービス数                                                   |
| **Autodiscovery**                          |                                                                                                                        |
| autodiscovery.discovery_queue_depth         | 現在 Agent のインテグレーション検出キューにあるサービス数                                                |
| autodiscovery.discovery_results             | Agent のインテグレーション検出試行回数。成功または失敗という結果でタグ付け                             |
| **プロセス管理**                         |                                                                                                                        |
| runtime.procmgr_daemon_reachable            | Agent が `dd-procmgrd` プロセス管理デーモンに到達できるかどうか                                                   |
| runtime.procmgr_daemon_ready                | `dd-procmgrd` がプロセスの監視準備が完了したと報告しているかどうか                                                  |
| runtime.procmgr_daemon_service_state        | `dd-procmgrd` の OS ユニットまたは Windows サービスの状態 (gRPC の準備完了状態ではない)。状態でタグ付け                                 |
| runtime.procmgr_process_running             | `dd-procmgrd` によって監視されているプロセスが実行中かどうか (プロセスごと)                                                  |
| runtime.procmgr_process_state               | `dd-procmgrd` が監視対象プロセスについて報告する状態。プロセスおよび状態でタグ付け                                  |
| runtime.agent_service_installed             | Agent サービスがホストにインストールされているかどうか (サービスごと)                                                         |
| runtime.agent_service_procmgr_configured    | Agent サービスに `dd-procmgrd` 用の `processes.d` 構成ファイルがあるかどうか (サービスごと)                         |
| runtime.agent_service_management_mode       | Agent サービスを管理するスーパーバイザー。サービスとモード (none、procmgr、systemd、windows_service) でタグ付け        |
| runtime.agent_service_running               | スーパーバイザーの管理下で Agent サービスプロセスが稼働しているかどうか。サービスとスーパーバイザー (procmgr、systemd、windows_service) でタグ付け |
| **GPU モニタリング**                          |                                                                                                                        |
| gpu.device_total                            | システム内の GPU の総数                                                                                     |
| amd_gpu.device_total                        | システム内の AMD GPU の総数                                                                                 |
| gpu.collectors__created                     | 作成された GPU メトリクスコレクターの数。成功または失敗という結果、コレクター、GPU のプロパティでタグ付け            |
| gpu.collectors__collection_runs             | GPU メトリクスコレクターの実行回数。コレクターと GPU のプロパティでタグ付け                                            |
| gpu.collectors__collection_errors           | 失敗した GPU メトリクスコレクターの実行回数。コレクターと GPU のプロパティでタグ付け                                     |
| gpu.container_gpu_mapping_failure_pct       | GPU をデバイスにマッピングできなかった GPU コンテナの割合                                                |
| gpu.driver_events__parse_failures           | 解析できなかった NVIDIA ドライバーイベントの数。理由でタグ付け                                              |
| **APM**                                     |                                                                                                                        |
| trace.enabled                               | trace-agent プロセスが実行中かどうか。                                                                           |
| trace.working                               | trace-agent プロセスがトレースを受信および送信しているかどうか。                                                      |
| **Synthetic Monitoring**                              |                                                                                                                        |
| synthetics_agent.checks_received            | 受信したテストの数                                                                                               |
| synthetics_agent.checks_processed           | 実行されたテストの数                                                                                               |
| synthetics_agent.error_test_config          | テスト構成エラーの数                                                                                           |
| synthetics_agent.traceroute_error           | traceroute (トレースルート) エラーの数                                                                                            |
| synthetics_agent.evp_send_result_failure    | 結果送信時のエラー数                                                                                  |
| **Cluster Agent**                           |                                                                                                                        |
| admission_webhooks.mutation_attempts        | アドミッション Webhook のミューテーション試行回数                                                                          |
| admission_webhooks.library_injection_attempts | ライブラリインジェクションの試行回数                                                                                 |
| admission_webhooks.library_injection_errors | ライブラリインジェクションエラーの数 |
| admission_webhooks.patcher_errors           | アドミッション Webhook パッチャーのエラー数                                                                             |
| admission_webhooks.rc_provider_configs | リモート構成プロバイダー構成の数 |
| admission_webhooks.rc_provider_configs_invalid | 無効なリモート構成プロバイダー構成の数 |
| admission_webhooks.image_resolution_attempts | イメージ解決の試行回数 |
| autodiscovery.errors                        | Autodiscovery エラーの数                                                                                         |
| autodiscovery.watched_resources             | Autodiscovery で監視されているリソースの数                                                                              |
| cluster_checks.configs_dispatched | ディスパッチされたクラスターチェック構成の数 |
| cluster_checks.configs_dangling | 孤立したクラスターチェック構成の数 |
| cluster_checks.configs_info | ディスパッチされたクラスターチェックの名前 |
| cluster_checks.unscheduled_check | スケジュールされていないクラスターチェックの数 |
| cluster_checks.nodes_reporting              | Cluster Agent に報告しているノードエージェントの数                                                                   |
| cluster_checks.rebalancing_decisions | クラスターチェックの再分散決定の数 |
| cluster_checks.successful_rebalancing_moves | 成功したクラスターチェックの再分散移動の数 |
| cluster_checks.failed_stats_collection      | Cluster Checks Runner による統計収集の失敗回数                                                        |
| endpoint_checks.configs_dispatched | ディスパッチされたエンドポイントチェック構成の数 |
| instrumentation_controller.resources | コントローラーによって追跡されている `DatadogInstrumentation` リソースの数 |
| instrumentation_controller.reconciliations | `DatadogInstrumentation` セクションの調整試行の数。セクションとステータスでタグ付け |
| language_detection_patcher.patches | 言語検出パッチャーのパッチ数 |
| metadata_streaming.history_resyncs          | Agent が保持されているバージョン履歴に追いつけなくなったために Cluster Agent が行った再同期の合計回数 |
| tagger.stored_entities                      | タグ設定機能に保存されているエンティティの数                                                                                |
| workloadmeta.stored_entities                | WorkloadMeta に保存されているエンティティの数                                                                              |
| workloadmeta.pull_errors                    | WorkloadMeta のプルエラー数                                                                                     |
| appsec_injector.watched_changes             | 監視対象リソースに対して AppSec インジェクターが検出した変更の数                                                |
| appsec_injector.sidecar_mutations           | AppSec インジェクターのサイドカーアドミッション結果 (Pod のミューテーションおよび削除) の数                                       |
| appsec_injector.enabled                     | AppSec インジェクターが実行される各プロキシタイプの場合、1 に設定されます、プロキシタイプとインジェクションモードでタグ付け                     |
| agent_performance.containers_restarts       | Cluster Agent および Cluster Checks Runner の Pod におけるコンテナ再起動数                                      |
| agent_performance.containers_terminated     | Cluster Agent および Cluster Checks Runner の Pod におけるコンテナ終了数。理由でタグ付け                |
| agent_performance.memory_usage              | Cluster Agent および Cluster Checks Runner の Pod におけるコンテナランタイムメモリ使用量の合計 (バイト単位)                   |
| agent_performance.memory_limit              | Cluster Agent および Cluster Checks Runner の Pod におけるコンテナランタイムメモリ制限の合計 (バイト単位)                  |
| agent_performance.cpu_usage                 | Cluster Agent および Cluster Checks Runner の Pod におけるコンテナランタイム CPU 使用量の合計 (CPU コア単位)                  |
| **eBPF**                                    |                                                                                                                        |
| ebpf.core_load_success                      | eBPF CO-RE プログラムのロード成功数                                                                    |
| ebpf.core_load_error                        | eBPF CO-RE プログラムのロードエラー数                                                                         |
| ebpf.core_remoteconfig_success              | リモート構成からの BTF (BPF Type Format) データのダウンロード成功数                                 |
| ebpf.core_remoteconfig_error                | リモート構成からの BTF データのダウンロードエラー数                                                        |
| **CSI ドライバー**                              |                                                                                                                        |
| datadog_csi_driver.node_publish_volume_attempts   | CSI ノードサーバーが受信したボリューム公開 (マウント) リクエストの数。ステータスおよびボリュームタイプでタグ付け      |
| datadog_csi_driver.node_unpublish_volume_attempts | CSI ノードサーバーが受信したボリュームの公開解除 (アンマウント) リクエストの数。ステータスでタグ付け                  |
| datadog_csi_driver.library_resolutions            | ボリュームの APM (Application Performance Monitoring) ライブラリの解決試行回数。ライブラリおよび結果でタグ付け                          |
| datadog_csi_driver.library_download_duration_seconds_count | レジストリからのライブラリダウンロード数 (ダウンロード所要時間ヒストグラムのカウント)。ライブラリおよびレジストリでタグ付け |
| datadog_csi_driver.library_download_duration_seconds_sum   | レジストリからのライブラリのダウンロード所要時間の合計 (秒単位、ダウンロード所要時間ヒストグラムの合計)。ライブラリおよびレジストリでタグ付け|
| datadog_csi_driver.library_cleanup                | 未使用のキャッシュ済みライブラリに対するクリーンアップ試行回数。ライブラリ、ステータス、戦略でタグ付け                  |
| datadog_csi_driver.libraries_cached               | ディスクに保存されているライブラリバージョンの数 (ライブラリごと)                                                          |
| datadog_csi_driver.libraries_cached_bytes         | キャッシュ済みライブラリのディスク上の累積サイズ (バイト単位、ライブラリごと)                                              |
| datadog_csi_driver.library_volume_links           | ライブラリにリンクされているボリュームの数 (ライブラリごと)                                                              |

該当するメトリクスのみが出力されます。たとえば、DBM が有効になっていない場合、データベース関連のメトリクスは一切出力されません。

### トラブルシューティングメトリクス {#troubleshooting-metrics}

Agent v7.85.0 以降、Datadog サポートは、データ欠落などの問題を調査するために、ホスト上で以下の追加メトリクスの収集を一時的に有効にすることができます。
これらのメトリクスは、それ以外の場合は収集されず、Agent のテレメトリまたは Remote Configuration が無効になっている場合は収集されません。

| メトリクス ([ソース][2])                       | 説明                                                                                                            |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **データ配信**                           |                                                                                                                        |
| transactions.errors                         | トランザクションエラーの数。ドメイン、エンドポイント、およびエラータイプ (DNS、コネクション、TLS、書き込み、または HTTP エラー) でタグ付け  |
| transactions.dropped                        | Agent によって破棄されたトランザクションの数。ドメインおよびエンドポイントでタグ付け                                              |
| transactions.retry_queue_size               | 再試行待ちのトランザクション数。ドメインでタグ付け                                                         |
| transactions.connection_events              | Datadog への DNS ルックアップおよび新規コネクションの成功数。イベントタイプでタグ付け                                   |
| **集計**                             |                                                                                                                        |
| aggregator.flush                            | Agent アグリゲーターによってフラッシュされたシリーズ、スケッチ、イベント、およびサービスチェックの数。データタイプおよびステータスでタグ付け  |
| aggregator.processed                        | Agent アグリゲーターによって受信されたサンプルの数。データタイプでタグ付け                                                 |
| **DogStatsD**                               |                                                                                                                        |
| dogstatsd.processed                         | DogStatsD によって処理されたメトリクス、イベント、およびサービスチェックの数。メッセージタイプおよびステータス (ok または error) でタグ付け   |
| dogstatsd.udp_packets                       | DogStatsD UDP パケットの数。ステータス (ok または error) でタグ付け                                                         |
| dogstatsd.uds_packets                       | DogStatsD UDS パケットの数。トランスポートおよびステータス (ok または error) でタグ付け                                           |
| dogstatsd.uds_origin_detection_error        | DogStatsD UDS 起点検出エラーの数。トランスポートでタグ付け                                                    |
| **入力**                                  |                                                                                                                        |
| checks.warnings                             | チェックによって発生した警告の数 (チェックごと)                                                                          |
| checks.metrics_samples                      | チェックによって送信されたメトリクスサンプルの数 (チェックごと)                                                                 |


[1]: https://github.com/DataDog/datadog-agent/blob/4dc6ed6eb069bdea7e93f2d267ac5086a98c968c/comp/core/agenttelemetry/impl/sender.go#L218-L221
[2]: https://github.com/search?q=repo%3ADataDog%2Fdatadog-agent+content%3A%2Fvar+defaultProfiles%2F+path%3Acomp%2Fcore%2Fagenttelemetry%2Fimpl%2Fconfig.go+content%3A%2Fprofiles%3A%2F+content%3A%2F-+name%3A+checks%2F+content%3A%2Fmetric%3A%2F+content%3A%2Fexclude%3A%2F&type=code

{{< /site-region >}}

### 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/
[2]: /ja/api/
[3]: https://keys.datadoghq.com/DATADOG_APT_KEY_382E94DE.public
[4]: https://keys.datadoghq.com/DATADOG_APT_KEY_F14F620E.public
[5]: https://keys.datadoghq.com/DATADOG_RPM_KEY_FD4BF915.public
[6]: https://keys.datadoghq.com/DATADOG_RPM_KEY_E09422B3.public
[7]: /ja/agent/faq/network/
[8]: /ja/agent/configuration/proxy/
[9]: /ja/agent/troubleshooting/
[10]: /ja/containers/docker/?tab=standard
[11]: https://www.datadoghq.com/security/?tab=contact
[12]: https://www.datadoghq.com/support/
[13]: /ja/agent/faq/windows-agent-ddagent-user/
[14]: /ja/agent/configuration/secrets-management/
[15]: https://keys.datadoghq.com/DATADOG_APT_KEY_C0962C7D.public
[16]: https://keys.datadoghq.com/DATADOG_RPM_KEY_B01082D3.public
[17]: https://keys.datadoghq.com/DATADOG_RPM_KEY_4F09D16B.public
[18]: https://keys.datadoghq.com/DATADOG_APT_KEY_06462314.public
[19]: /ja/data_security/guide/public_artifact_vulnerabilities/