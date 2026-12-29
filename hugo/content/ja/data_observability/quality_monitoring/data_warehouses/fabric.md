---
description: Microsoft Fabric Warehouse を Datadog Data Observability に接続して、データ品質を監視し、使用状況を追跡して、問題を検出します。
further_reading:
- link: /data_observability/
  tag: ドキュメント
  text: Data Observability の概要
- link: /monitors/types/data_observability/
  tag: ドキュメント
  text: Data Observability モニター
- link: /integrations/azure/
  tag: ドキュメント
  text: Azure インテグレーション
title: Microsoft Fabric Warehouse
---
{{< callout url="#" btn_hidden="true" header="プレビュー" >}}
Microsoft Fabric Warehouse 向け Data Observability はプレビュー版です。組織で有効にするには、Datadog 担当者にお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

Microsoft Fabric Warehouse インテグレーションは、Datadog を Fabric ウェアハウスに接続し、メタデータ、クエリ履歴、テーブルレベルのメトリクスを同期します。これを使用して、データ品質の監視、異常の検出、およびウェアハウス全体にわたるデータリネージの追跡を行います。

Datadog は、Datadog Azure インテグレーションで構成されたアプリ登録(サービスプリンシパル)を使用して Fabric に対して認証します。Datadog は、Fabric REST API を使用してワークスペースとウェアハウスを検出します。その後、各ウェアハウスの SQL エンドポイントに接続してメタデータを読み取り、データ品質クエリを実行し、[Query Insights][1] からクエリ履歴を読み取ります。

## 前提条件 {#prerequisites}

開始する前に、以下が準備されていることを確認してください。

- アプリ登録を使用して設定された [Datadog Azure インテグレーション][2]。Data Observability には、ログ転送とメトリクス収集は必要ありません。
- テナント設定を表示および変更できる Fabric 管理者。
- 監視対象の各 Fabric ワークスペースにおける管理者またはメンバーのロール。
- 稼働中のキャパシティ上で稼働し、パブリックインターネットからの接続を受け入れるウェアハウス。

## Fabric で Datadog へのアクセスを許可{#grant-datadog-access-in-fabric}

### ステップ 1: テナント設定を確認{#step-1-check-the-tenant-setting}

1. Fabric で、[tenant settings][3] を開きます。
2. {{< ui >}}Developer settings{{< /ui >}}の下で、{{< ui >}}Service principals can call Fabric public APIs{{< /ui >}}を展開します。
3. 設定が有効になっていることを確認します。新しい Fabric テナントでは、デフォルトで有効になっています。
4. 設定が {{< ui >}}Specific security groups{{< /ui >}} に適用される場合は、Datadog Azure インテグレーションのアプリ登録をそれらのグループのいずれかに追加します。

### ステップ 2: ワークスペースにアプリ登録を追加{#step-2-add-the-app-registration-to-your-workspaces}

監視対象の各ワークスペースについて: 

1. Fabric でワークスペースを開き、{{< ui >}}Manage access{{< /ui >}} をクリックします。
2. {{< ui >}}Add people or groups{{< /ui >}} をクリックします。
3. Datadog Azure インテグレーションが使用するアプリ登録の名前を入力します。
4. {{< ui >}}Contributor{{< /ui >}} または {{< ui >}}Viewer{{< /ui >}} を選択し、{{< ui >}}Add{{< /ui >}} をクリックします。

必要な機能に基づいてロールを選択します: 

{{< tabs >}}
{{% tab "共同作成者（推奨）" %}}

共同作成者ロールは、クエリ履歴やリネージを含む、Fabric Warehouse のすべての Data Observability 機能をサポートします。[Query Insights][101] を読み取るには、Microsoft の要件により共同作成者以上のロールが必要です。

**注**: 共同作成者ロールは、ワークスペース内のすべてのウェアハウスに対する `CONTROL` を付与し、これには書き込みアクセス権が含まれます。Datadog は読み取りクエリのみを実行します。

[101]: https://learn.microsoft.com/fabric/data-warehouse/query-insights

{{% /tab %}}
{{% tab "閲覧者" %}}

閲覧者ロールは、ワークスペース内のすべてのウェアハウスへの読み取り専用アクセス権を付与します。メタデータ同期とデータ品質モニターはサポートされていますが、クエリ履歴やリネージはサポートされていません。[インテグレーションを設定する][1] 際は、{{< ui >}}Collect query history{{< /ui >}} をオフのままにしてください。

`DENY` ステートメント、行レベルセキュリティ、列レベルセキュリティ、動的データマスキングなどの SQL レベルの制限が、アプリ登録に適用されます。ロールが読み取れないテーブルや列は Datadog に表示されず、それらに対するモニターは失敗します。

[1]: #configure-the-integration-in-datadog
{{% /tab %}}
{{< /tabs >}}

ワークスペースロールは、後で作成されたウェアハウスを含め、ワークスペース内のすべてのウェアハウスに適用されます。個々のウェアハウスを共有したり、`GRANT` ステートメントを実行したりする必要はありません。

アプリ登録を含む Microsoft Entra セキュリティグループにロールを割り当てることもできます。グループを介したロールの割り当てが有効になるまで、最大 1 時間かかる場合があります。

## Datadog でインテグレーションを設定{#configure-the-integration-in-datadog}

1. Datadog で、{{< ui >}}Datadog Data Observability{{< /ui >}} > [{{< ui >}}Settings{{< /ui >}}][4] に移動します。
2. {{< ui >}}Microsoft Fabric Warehouse{{< /ui >}} セクションで、{{< ui >}}Configure{{< /ui >}} をクリックします。

   {{< img src="data_observability/fabric/data_obs_fabric_on_integrations_page.png" alt="[Data Observability Settings](データオブザーバビリティ設定)ページの [Microsoft Fabric Warehouse] 行。[Configure](設定)ボタンがあります。" style="width:100%;" >}}

   セクションに {{< ui >}}Install Azure integration{{< /ui >}} が表示されている場合は、まずアプリ登録を使用して [Datadog Azure インテグレーション][2] を設定します。

3. ワークスペースに追加したアプリ登録を選択し、{{< ui >}}Configure{{< /ui >}} をクリックします。

   {{< img src="data_observability/fabric/data_obs_fabric_select_app_registration.png" alt="Microsoft Fabric Warehouse の Azure アプリ登録リスト。各アプリ登録に [Configure] ボタンがあります。" style="width:100%;" >}}

4. {{< ui >}}Monitor Fabric Warehouses{{< /ui >}} をオンにします。
5. 必要に応じて、{{< ui >}}Warehouse filters{{< /ui >}} を追加します。アプリ登録がアクセスできるすべてのウェアハウスを監視するにはフィールドを空のままにし、対象を絞るにはウェアハウスごとにフィルターを 1 つ入力します。
   - `<WAREHOUSE_NAME>`: 任意のワークスペース内のこの名前のウェアハウスと一致します。
   - `<WORKSPACE_ID>/<WAREHOUSE_NAME>`: 1 つのワークスペース内のウェアハウスと一致します。ワークスペース ID は、ワークスペース URL の `/groups/` の後に表示されます。
6. 必要に応じて、{{< ui >}}Collect query history{{< /ui >}} をオンにして、リネージとクエリ分析のために Query Insights からクエリ履歴を収集します。このオプションには、共同作成者ロール以上が必要です。

   {{< img src="data_observability/fabric/data_obs_fabric_configure.png" alt="[Monitor Fabric Warehouses](Fabric ウェアハウスを監視)と [Collect query history](クエリ履歴を収集)のトグル、および任意指定のウェアハウスフィルターフィールド。" style="width:100%;" >}}

7. {{< ui >}}Save{{< /ui >}} をクリックします。

## 次のステップ {#next-steps}

インテグレーションを設定すると、Datadog は 1 時間ごとにウェアハウスのメタデータを同期します。最初の同期には最大 1 時間かかります。クエリが Query Insights に表示されるまでに最大 15 分かかる場合があり、その後 Datadog が収集します。

最初の同期が完了したら、[Data Observability モニター][5] を作成して、行数、列レベルのメトリクス、カスタム SQL メトリクスに関するアラートの送信を開始します。Fabric はテーブルレベルの最終更新日時を公開していないため、鮮度を監視するにはタイムスタンプ列に鮮度モニターを作成します。

## トラブルシューティング {#troubleshooting}

ワークスペースロールへの変更が Fabric に適用されるまで、最大 1 時間かかる場合があります。最近ロールを追加、変更、または削除した場合は、トラブルシューティングを行う前にしばらくお待ちください。

ウェアハウスやテーブルが見つからない場合は、以下を確認してください。

- アプリ登録が、ウェアハウスを含むワークスペースに対するロールを持っていること。
- ウェアハウスが、設定されたウェアハウスフィルターのいずれかと一致していること。
- ウェアハウスのキャパシティが稼働していること。
- 閲覧者ロールの場合、SQL レベルの制限によってアプリ登録からテーブルが隠されていないこと。

Datadog が無効な資格情報を報告する場合は、Datadog Azure インテグレーションでクライアント ID、テナント ID、クライアントシークレットを確認します。

Datadog が SQL ログインの失敗を報告する場合は、アプリ登録がワークスペースのロールを持っていることを確認します。Fabric は、ワークスペースロールを持たない ID からの SQL ログインを拒否します。

クエリ履歴の取得が権限エラーで失敗する場合は、アプリ登録にワークスペースの共同作成者ロール以上を割り当てます。

## 制限事項 {#limitations}

- Fabric Warehouse アイテムのみがサポートされています。レイクハウス SQL 分析エンドポイント、Fabric の SQL データベース、およびその他の Fabric アイテムタイプはサポートされていません。
- プライベートリンクを使用するワークスペースなど、インバウンドのパブリックアクセスを制限するワークスペースはサポートされていません。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://learn.microsoft.com/fabric/data-warehouse/query-insights
[2]: /ja/integrations/azure/
[3]: https://learn.microsoft.com/fabric/admin/about-tenant-settings#how-to-get-to-the-tenant-settings
[4]: https://app.datadoghq.com/data-obs/settings/integrations
[5]: /ja/monitors/types/data_observability/