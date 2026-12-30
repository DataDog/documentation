---
further_reading:
- link: /integrations/servicenow/
  tag: ドキュメント
  text: ServiceNow インテグレーション
- link: https://www.datadoghq.com/blog/servicenow-cmdb-it-management-datadog
  tag: ブログ
  text: ServiceNow CMDB と Datadog でインフラストラクチャを管理する
title: ServiceNow CMDB エンリッチメントを設定する
---
## 概要 {#overview}

**ServiceNow Integration**は、ServiceNow の構成管理データベース(CMDB)を使用して、Datadog 内のデータをエンリッチし、コンテキストを付与します。このインテグレーションは、以下の主要な機能を提供します。

- [**ホストのタグ付け**](#host-tagging): Datadog のホストを ServiceNow CMDB のメタデータでエンリッチし、データの整理とフィルタリングを改善します。
- [**サービスのタグ付け**](#service-tagging): ServiceNow CMDB のサービスと関連するメタデータを Datadog Service Catalog に取り込みます。
- [**ネットワークデバイスのタグ付け**](#network-device-tagging): ServiceNow CMDB のメタデータを使用して、Datadog で監視しているネットワークデバイスにタグを追加します。
- [**参照テーブル**](#reference-tables): 値フィールドを主キーにマッピングし、ServiceNow の CI の追加フィールドを使って Datadog のログとイベントを自動的にエンリッチします。

## セットアップ {#setup}

インテグレーションを設定する前に、Datadog で ServiceNow インスタンスを使用して [ServiceNow タイルを設定][10]してあることを確認してください。

## ホストのタグ付け {#host-tagging}

ホストのタグ付けを通じて、Datadog のホストを ServiceNow CMDB のメタデータでエンリッチします。
ホストタグの取り込みを有効にするには:

1. ServiceNow で、Datadog でタグ付けするすべてのホストを返す [Query Builder][1] クエリを設定します。クエリが希望する更新間隔で実行されるようにスケジュールを設定し、保存します。
1. Datadog の ServiceNow インテグレーションタイルに移動します。[**Configure**] セクションの [**CMDB Enrichment**] タブで、[**Host Tagging**] を選択します。
1. [**Query Configuration**] で、[**Add New Query**] をクリックします。
1. ドロップダウンメニューから [**ServiceNow Instance**] と [**Query**] を選択します。
1. クエリのルート CI のホスト名フィールドを Datadog のホスト名フィールドにマッピングする値を、[**Hostname Column**] で選択します。ドロップダウンのオプションは、クエリビルダーのクエリの開始ノードから取得されます。
1. 必要に応じて、[**Column Name Maps**] でフィールド名の再マッピングを選択します。デフォルトでは、タグは `tagName:columnValue` の形式でホストに適用され、`tagName` はテーブル名と列名を組み合わせたものです。
1. [**Save**] をクリックします。

クエリのスケジュール実行後まもなく、ホストタグが Datadog に反映されます。Datadog の [Events Explorer][2] で `source:servicenow` を検索すると、取り込みプロセスを監視できます。

### 追加の非 CMDB フィールドのタグ付け {#additional-non-cmdb-field-tagging}

一部の ServiceNow テーブルは CMDB に属さず、Query Builder では選択できません。これらのテーブルのタグで Datadog のホストをエンリッチするには、設定タイルの [**Additional Fields**] をクリックし、前述のとおりホストタグ付けクエリを設定して、完全なドットウォークパスを指定します。パスは、クエリ用に構成されたルートテーブルの最初の属性名から開始する必要があります。たとえば、ルート CI が `cmdb_ci_server` のクエリに `vendor.manufacturer.name` を入力すると、ホストに `cmdb_ci_server_manufacturer_name` タグが設定されます。

**注**: ServiceNow Table API でサポートされているドットウォーク可能なパスのみ、[Additional Fields] で使用できます。多対多のリレーションシップはそのままでは機能しない可能性があり、追加の構成が必要になる場合があります。

## サービスタグ付け{#service-tagging}

サービスタグ付けを通じて、ServiceNow CMDB のメタデータで Datadog Service Catalog をエンリッチします。
サービスタグ付けを使用すると、ServiceNow CMDB のサービスを Datadog の [Service Catalog][3] に取り込めます。

サービスデータの取り込みを有効にするには、次の手順に従います。

1. ServiceNow で、Service Catalog のエンリッチに使用するすべてのサービスを返す [Query Builder][1] クエリを設定します。クエリが希望する更新間隔で実行されるようにスケジュールを設定し、保存します。
1. Datadog の ServiceNow インテグレーションタイルに移動します。[**Configure**] セクションの [**CMDB Enrichment**] タブで、[**Service Tagging**] を選択します。
1. [**Query Configuration**] で、[**Add New Query**] をクリックします。
1. ドロップダウンメニューから [**ServiceNow Instance**] と [**Query**] を選択します。
1. [**Service Name Column**] のドロップダウンメニューから値を選択します。この値はクエリのルートサービス CI の列名と一致し、サービスカタログのサービス名に反映されます。
1. スキーママッピングを設定して、サービスに関する追加のメタデータをサービスカタログに取り込みます。詳細は[サービス定義][4]を参照してください。Datadogが取り込みを受け入れるには、マッピング内の各フィールドが、サービスカタログのサービス定義スキーマにマッピングするための正しい型である必要があります。
1. [**Save**] をクリックします。

クエリのスケジュール実行から数分後に、Datadog にサービスデータが反映されます。取り込みエラーを表示するには、[Events Explorer][2] に移動し、`source:servicenow` に一致するイベントを検索します。

## ネットワークデバイスのタグ付け{#network-device-tagging}

ServiceNow CMDB のデータを使用して、Datadog のネットワークデバイスにタグを追加します。

デバイスのタグ付けにより、Datadog の [Network Device Monitoring][5] で監視しているネットワークデバイスを、ServiceNow CMDB のデバイスメタデータで動的にエンリッチできます。この機能には Datadog Agent 7.71 以降が必要です。

**注**: 
* タグのエンリッチメントを行うには、デバイスが Datadog のインフラストラクチャと ServiceNow のトポロジの両方に存在する必要があります。
* Datadog では、Datadog Agent の [`snmp.d/conf.yaml`][6] ファイル内の `init_config` の下に `use_device_id_as_hostname: true` を設定することを推奨します。これにより、SNMP チェックのメトリクスとサービスチェックに `host:device:<DEVICE_ID>` タグが付けられます。ダッシュボード、モニター、クエリは、各データポイントを生成したデバイスと関連付けることができます。

デバイスタグの取り込みを有効にするには:

1. ServiceNow インスタンスで [Query Builder][1] クエリを設定します。デバイスの IP(インターネットプロトコル) アドレスが返されることを確認してください。IP はプライマリ IP だけでなく、Datadog でそのデバイスについて収集されたすべての IP アドレスと照合されます。クエリが希望する更新間隔で実行されるようにスケジュールします(Datadog では 1 時間ごとの実行を推奨します)。
1. Datadog でカスタム IP 名前空間を使用している場合は、それを ServiceNow に追加する必要があります。ネットワークデバイス CI に `u_dd_device_namespace` という名前の列を作成し、各デバイスに対応する名前空間を入力します。この列が存在しない場合、ServiceNow はデフォルトの名前空間を使用します。
1. ServiceNow でクエリを保存した後、Datadog の ServiceNow インテグレーションタイルに移動します。**[Configure](構成)** セクションの **[CMDB Enrichment](CMDB の情報補完)** タブで、**[Device Tagging](デバイスのタグ付け)** を選択します。
1. **[Query Configuration](クエリの構成)** で、**[Add New Query](新しいクエリを追加)** をクリックします。
1. ドロップダウンメニューから **[ServiceNow Instance](ServiceNow インスタンス)** と **[Query](クエリ)** を選択します。
1. クエリの IP アドレスフィールドを Datadog の IP アドレスフィールドにマッピングする **[IP Address](IP アドレス)** 列を選択します。
1. 必要に応じて、フィールド名の再マッピングを選択します。
1. **[Save](保存)** をクリックします。

クエリのスケジュールされた実行後、数分以内に Datadog でネットワークデバイスのタグが反映されます。取り込みエラーが発生した場合は、イベントエクスプローラーで確認できるイベントを通じて報告されます。

Datadog の [Events Explorer][2] で、検索クエリのスコープを `source:servicenow` に設定することで、取り込みプロセスを監視できます。

## 参照テーブル {#reference-tables}

ServiceNow データを参照テーブルにインポートする前に: 

1. 取り込み対象のインスタンスを使用して [ServiceNow インテグレーションタイルを構成します][10]。
2. 構成した ServiceNow ユーザーに `cmdb_query_builder_read` ロールを付与します。同じユーザーを使用して Query Builder クエリを作成し、実行します。
3. [Query Builder][8]のクエリを作成して保存します。希望する更新間隔で実行されるようにスケジュールを設定します。

クエリを選択し、ドットウォークしたパスを使用して CMDB(構成管理データベース) 以外のフィールドを追加し、Datadog でテーブルを作成する方法については、[ServiceNow から参照テーブルを作成する][11]を参照してください。

## トラブルシューティング {#troubleshooting}

タグ付けを正しく機能させるには、システムで以下が満たされていることを確認してください。

- Query Builder クエリを作成および実行するユーザーが、Datadog の設定内のユーザー名と一致していること。ServiceNow のユーザーには、`cmdb_query_builder_read` ロールが必要です。
- クエリによって返される結果の数が、ServiceNow の `glide.cmdb.query.max_results_limit` 設定以下であること。デフォルトでは、最大結果数は 10000 です。設定を変更するには、**[Configuration](構成)** > **[CMDB Properties](CMDB プロパティ)** > **[Query Builder Properties](Query Builder プロパティ)** に移動します。
- Query Builder クエリで構成されたすべての CI(構成アイテム) には、`1` ラベルが必要です。これにより、パーサーがサポートしていない重複した CI が作成されていないことを確認できます。

## 制限事項 {#limitations}

- 取り込みは、実行ごとに 100k ホストまでに制限されています。
- ホストおよびデバイスへの更新は、1 時間あたり数千件に制限されています。スケジュール間隔を選択する際は、この制限を考慮してください。
- Datadog のホストエイリアスは、大文字と小文字を区別します。取り込まれた CMDB ホスト名は、Datadog の対応するホスト名と完全に一致している必要があります。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.servicenow.com/bundle/xanadu-servicenow-platform/page/product/configuration-management/concept/cmdb-query-builder-landing-page.html
[2]: https://app.datadoghq.com/event/explorer
[3]: https://docs.datadoghq.com/ja/tracing/service_catalog/
[4]: https://docs.datadoghq.com/ja/tracing/service_catalog/adding_metadata/
[5]: https://docs.datadoghq.com/ja/network_monitoring/devices/
[6]: https://docs.datadoghq.com/ja/network_monitoring/devices/snmp_metrics/
[8]: https://docs.servicenow.com/bundle/rome-servicenow-platform/page/product/configuration-management/task/use-cmdb-query-builder.html
[10]: /ja/integrations/servicenow/#configure-the-servicenow-tile-in-datadog
[11]: /ja/reference_tables/?tab=integrations#servicenow