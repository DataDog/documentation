---
aliases:
- /ja/tracing/guide/adaptive_sampling
description: サービスエンドポイントの可視性を維持しながら、特定のターゲットに合わせてサンプリングレートを自動的に調整します。
disable_toc: false
further_reading:
- link: /tracing/trace_pipeline/ingestion_mechanisms
  tag: ドキュメント
  text: 取り込みメカニズム
- link: /tracing/trace_pipeline/ingestion_controls
  tag: ドキュメント
  text: 取り込みコントロール
- link: https://www.datadoghq.com/architecture/optimizing-distributed-tracing-best-practices-for-remaining-within-budget-and-capturing-critical-traces/
  tag: アーキテクチャセンター
  text: '分散トレーシングの最適化: 予算内に収め、重要なトレースをキャプチャするためのベストプラクティス'
site_support_id: adaptive_sampling
title: アダプティブサンプリング
---
## 概要 {#overview}

Datadog **アダプティブサンプリング**は、特定の目標取り込み量(GB 単位)に近い状態を維持しながら、より関連性の高いトレースをキャプチャするのに役立ちます。

アダプティブサンプリングをサンプリング戦略として選択すると、1 つ以上のサービスに対するトレース取り込みの月間目標量を設定できます。これにより、これらのサービスの消費量が月末に目標量と一致するようになり、同時にエンドポイントの可視性も維持されます。

アダプティブサンプリングは、[リモート構成][3]と既存の[サンプリングルール][7]メカニズムを使用して、環境、サービス、リソースの組み合わせごとにサンプリングレートを動的に調整します。これにより、以下のことが可能になります。
- 指定した月間取り込み量の目標を達成する。
- サービス、リソース、環境の組み合わせごとに 5 分ごとに少なくとも 1 件のトレースをキャプチャすることで、トラフィックの少ないサービスやエンドポイントの可視性を確保する。

サービスでアダプティブサンプリングを使用するように構成するには、以下の手順に従います。

## 要件 {#requirements}

- Datadog Agent [7.53.0][2] 以降。
- Agent で[リモート構成][3]が有効になっていること。
- `APM Remote Configuration Write`[権限][4]。 
   **注**: この権限がない場合は、Datadog 管理者に依頼して、組織設定から権限を更新してもらってください。

### トレーシングライブラリのバージョン {#tracing-library-versions}

次の表は、アダプティブサンプリングに必要な SDK(ソフトウェア開発キット)の最低バージョンを示しています。

| 言語    | 必要な最小バージョン |
|-------------|--------------------------|
| Java        | [v1.34.0][5]             |
| Go          | [v1.68.0][6]             |
| Python      | [v3.14.2][10]             |
| Ruby        | [v2.0.0][11]             |
| Node.js     | [v5.16.0][12]            |
| .NET        | [v2.54.0][13]            |
| C++/プロキシ | [v0.2.2][14]             |
| PHP         | [v1.4.0][17]             |
| Rust        | [v0.4.0][20]             |

## 制限事項 {#limitations}

サンプリング設定に応じて、サービスと環境の組み合わせに制限が適用されます。

#### アダプティブサンプリング {#adaptive-sampling}

- アダプティブサンプリングにオンボードされる `service/env` 組み合わせの最大数は 800 です。
- アダプティブサンプリング用に構成された各固有の `service/env` ペアが、この制限にカウントされます。

#### リモートサンプリング設定 {#remote-sampling-configuration}

- リモートサンプリング設定を使用する `service/env` 組み合わせの最大数は **1000** です。
- この制限は、各サービスに対して定義されているサンプリングルールの数に関係なく適用されます。
- リモートサンプリングが有効になっている各固有の `service/env` ペアは、この制限に対して1回カウントされます。

#### アダプティブサンプリングとリモートサンプリングの両方を使用するサービス {#services-using-both-adaptive-and-remote-sampling}

- `service/env`の組み合わせでアダプティブサンプリングとリモートサンプリング設定の両方を使用する場合、それぞれの上限に 1 回ずつカウントされます(アダプティブサンプリングの上限 800 に 1 回、リモートサンプリングの上限 1000 に 1 回)。
- いずれの上限内でも、2 回カウント**されません**。

## アダプティブサンプリングのターゲットを設定 {#configure-the-adaptive-sampling-target}

適応型サンプリングを開始するには、まずターゲット戦略の設定を選択する必要があります。

- {{< ui >}}Set Target by Number of APM Hosts{{< /ui >}}: 割り当て量と導入済みのサービス数に比例するターゲットを設定します(例: APM(アプリケーションパフォーマンスモニタリング) ホスト数に基づく)
- {{< ui >}}Set Target by Data Volume{{< /ui >}}: 月あたりの GB 単位で固定ターゲットを設定します


|          | APM ホスト数によるターゲット設定                                                                                                              | データ量によるターゲット設定                                                                 |
|----------|--------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------|
| **メリット** | APM ホスト数およびオンボードされたサービス数に応じてスケーリングします。一度設定するだけで済みます                                                 | ターゲット内に収めるのに役立ちます                                                      |
| **デメリット** | Datadog に APM データを報告するホスト数に応じて変動する可能性があるため、特定のデータ量以下に抑えたい場合には適していません | 新しいサービスをアダプティブサンプリングにオンボードするたびにターゲットを編集する必要があります |

アダプティブサンプリングの月間ターゲットを設定するには: 
1. [Ingestion Control][18] ページに移動します。
2. {{< ui >}}Manage Adaptive Sampling Target{{< /ui >}}をクリックします。
  {{< img src="/tracing/guide/adaptive_sampling/adaptive_sampling_target_cta.png" alt="アダプティブサンプリングのターゲット設定を促す案内" style="width:100%;">}}
3. サンプリングのターゲット戦略を選択します: 
   - [APM ホスト数でターゲットを設定](#set-target-by-number-of-apm-hosts-recommended)
   - [データ量でターゲットを設定](#set-target-by-data-volume)
4. {{< ui >}}Apply{{< /ui >}}をクリックします。

### APM ホスト数でターゲットを設定(推奨) {#set-target-by-number-of-apm-hosts-recommended}

{{< img src="/tracing/guide/adaptive_sampling/percentage_based_target_setting.png" alt="割合に基づくターゲット設定" style="width:100%;">}}

月間ターゲットを割り当て量の割合として設定します。ページの下部には、その割合がどのように月間ターゲットのデータ量に換算されるかについて、より詳しい説明が記載されています。これは以下の積です: 

- {{< ui >}}global allotment{{< /ui >}}: `150GB * number_of_APM_hosts + 50GB * number_of_traced_serverless_invocations (if applicable) + 10GB * number_of_fargate_tasks (if applicable)`
- 上記で設定された{{< ui >}}percentage of allotment{{< /ui >}}
- 割り当てに対する{{< ui >}}contribution of onboarded services{{< /ui >}}。例えば、アダプティブサンプリングにオンボードされたサービスが取り込まれたデータの総量の 10%を占める場合、Datadog は全体の割り当て量の 10%をターゲットとします。この数値は、オンボードされるサービスの数に応じて増加します。

{{< img src="/tracing/guide/adaptive_sampling/percentage_based_target_computation.png" alt="割合に基づくターゲットの計算" style="width:100%;">}}

その月間ターゲットのデータ量は 30 分ごとに再計算されます。

### データ量でターゲットを設定{#set-target-by-data-volume}

{{< img src="/tracing/guide/adaptive_sampling/volume_based_target_setting.png" alt="データ量に基づくターゲット設定" style="width:100%;">}}

最初のサービスをアダプティブサンプリングの対象として設定する場合は、取り込み量のターゲットを `0` より大きい値に設定します。後続のサービスについては、新しいサービスがオンボードされた後、そのサービスの取り込み量を考慮して、割り当て目標を引き上げる必要があります。 
  <div class="alert alert-info">構成された目標は、アダプティブサンプリングにオンボードされたサービスにのみ割り当てられます。これには、アダプティブサンプリングにオンボードされていないサービスからの取り込み量や、ローカルサンプリングルール、Agent または SDK でローカルに構成されたその他の <a href="/tracing/trace_pipeline/ingestion_mechanisms#in-the-agent">サンプリングメカニズム</a>による取り込み量は含まれません。</div>

## サービスのアダプティブサンプリングの構成 {#configure-adaptive-sampling-for-a-service}

### サービスのリソース別サンプリングレートの表示 {#view-sampling-rates-by-resource-for-a-service}

サービスの適応型サンプリングを構成する前に、そのサービスの現在の取り込み構成を表示できます。

設定済みのサンプリングレートを確認するには: 

1. [[Ingestion Control][18]](取り込み制御) ページに移動します。
2. サービスをクリックして{{< ui >}}Service Ingestion Summary{{< /ui >}}を表示します。
3. サービスの各リソースに適用されているサンプリングレートが一覧表示されたテーブルを表示します。

{{< img src="/tracing/trace_indexing_and_ingestion/resource_sampling_rates.png" alt="リソース別のサンプリングレートテーブル" style="width:100%;">}}

テーブルには以下が含まれます。
- {{< ui >}}Ingested bytes{{< /ui >}}: サービスとリソースのスパンから取り込まれたバイト数。
- {{< ui >}}Downstream bytes{{< /ui >}}: ダウンストリームサービスを含め、そのサービスとリソースからサンプリングの判定が始まるスパンから取り込まれたバイト数。
- {{< ui >}}Configuration{{< /ui >}}: リソースのサンプリングレートのソース: 
  - `AUTOMATIC`: Agent の[デフォルトのヘッドベースサンプリング機構][8]。
  - `CONFIGURED LOCAL`: SDK でローカルに設定された[サンプリングルール][7]。
  - `CONFIGURED REMOTE`: Datadog UI から設定されたリモートサンプリングルール。
  - `ADAPTIVE REMOTE`: Datadog によって設定された適応型サンプリングルール。

サービスが適応型サンプリングにオンボードされると、サンプリングレートは 10 分ごとに調整され、再計算されます。

### サービスを適応型サンプリングにオンボードする{#onboard-a-service-to-adaptive-sampling}

サービスを適応型サンプリングにオンボードするには、次の手順を実行します。

1. [[Ingestion Control][18]] ページに移動します。
2. サービスをクリックして{{< ui >}}Service Ingestion Summary{{< /ui >}}を表示します。
3. {{< ui >}}Manage Ingestion Rate{{< /ui >}}をクリックします。
4. サービスのサンプリング戦略として{{< ui >}}Datadog adaptive sampling rates{{< /ui >}}を選択します。
5. (オプション) 特定のリソースで取得するデータを増やす場合(例: `GET /checkout` エンドポイントの 100%)や減らす場合(例: `/health` リクエストの 0.1%)は、そのリソースに明示的な[サンプリングレート][15]を設定します。
6. {{< ui >}}Apply{{< /ui >}}をクリックします。

<div class="alert alert-info">この設定を [<strong>Remotely</strong>](リモートで)適用する操作が無効になっている場合は、<a href="#requirements">Remote Configuration の要件</a>が満たされていることを確認してください。</div>

{{< img src="/tracing/guide/adaptive_sampling/adaptive_sampling_setting_modal.png" alt="適応型サンプリング設定モーダル" style="width:70%;">}}

Datadog がサービスのトラフィックパターンを観測し、サンプリングレートを計算して適用するまでに 5〜6 分かかるため、設定はその後に有効になります。リモートで設定されたリソースは、[{{< ui >}}Configuration{{< /ui >}}] 列に [`Configured Remote`] と表示されます。

## 権限{#permissions}

デフォルトでは、`Datadog Admin`ロールを持つユーザーのみが、適応型サンプリング設定を変更したり、サービスを適応型サンプリングにオンボードしたりできます。

組織でカスタムロールを使用している場合は、`APM Remote Configuration Write`と`APM Service Ingest Write`の[権限][4]を含むカスタムロールをユーザーに割り当ててください。

### アクセスを制限する{#restrict-access}
[きめ細かなアクセス制御][19]を使用して、サービスの適応型サンプリング設定を変更できるユーザーを管理します。ロール、チーム、または個々のユーザーに基づいてアクセスを制限できます。

{{< img src="/tracing/guide/adaptive_sampling/add_restriction.png" alt="権限制限モーダル" style="width:60%;">}}

アクセスを制限するには: 

{{< img src="/tracing/guide/adaptive_sampling/restrict_service_ingestion_permissions.png" alt="きめ細かなアクセス制御モーダルを開く" style="width:100%;">}}

**注**: `remote_config_write` 権限を持つユーザーのみが、個々のサービスの適応型サンプリング設定へのアクセスを制限できます。

1. サービスの Ingestion Control サイドパネルで [{{< ui >}}Permissions{{< /ui >}}] セクションを開きます。

2. {{< ui >}}Restrict access{{< /ui >}}をクリックします。

3. アクセス権を付与するチーム、ロール、またはユーザーを選択します。

4. {{< ui >}}Add{{< /ui >}}をクリックします。

## 詳細はこちら{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_pipeline/ingestion_controls#service-ingestion-summary
[2]: https://github.com/DataDog/datadog-agent/releases/tag/7.53.0
[3]: /ja/agent/remote_config
[4]: /ja/account_management/rbac/permissions/
[5]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.34.0
[6]: https://github.com/DataDog/dd-trace-go/releases/tag/v1.68.0
[7]: /ja/tracing/trace_pipeline/ingestion_mechanisms#in-tracing-libraries-user-defined-rules
[8]: /ja/tracing/trace_pipeline/ingestion_mechanisms#in-the-agent
[9]: /ja/tracing/trace_explorer/#live-search-for-15-minutes
[10]: https://github.com/DataDog/dd-trace-py/releases/tag/v3.14.2
[11]: https://github.com/DataDog/dd-trace-rb/releases/tag/v2.0.0
[12]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.16.0
[13]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v2.54.0
[14]: https://github.com/DataDog/dd-trace-cpp/releases/tag/v0.2.2
[15]: /ja/tracing/trace_pipeline/ingestion_controls#configure-the-service-ingestion-rates-by-resource
[16]: /ja/tracing/trace_pipeline/ingestion_controls
[17]: https://github.com/DataDog/dd-trace-php/releases/tag/1.4.0
[18]: https://app.datadoghq.com/apm/traces/ingestion-control
[19]: /ja/account_management/rbac/granular_access/
[20]: https://github.com/DataDog/dd-trace-rs/releases/tag/datadog-opentelemetry-v0.4.0