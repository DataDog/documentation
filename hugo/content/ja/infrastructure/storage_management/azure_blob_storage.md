---
further_reading:
- link: https://www.datadoghq.com/blog/datadog-storage-monitoring/
  tag: ブログ
  text: Storage Monitoring を使用して大規模なクラウドストレージを最適化し、トラブルシューティングする
- link: https://www.datadoghq.com/blog/storage-monitoring-recommendations/
  tag: ブログ
  text: Datadog Storage Monitoring を使用してクラウドストレージのコストを削減し、運用効率を向上させる
private: true
title: Microsoft Azure Blob Storage のストレージ管理
---
{{< callout url="https://www.datadoghq.com/product-preview/storage-monitoring/" >}}
  Storage Management はプレビュー版です。オブジェクトストレージの監視を開始するには、アクセスをリクエストします。
{{< /callout >}}

## セットアップ {#setup}

<div class="alert alert-info">Azure Marketplace 統合は、Storage Management ではサポートされていません。Azure を Datadog に接続するには、<a href="/integrations/azure">App Registration</a> を使用する必要があります。</div>

{{< tabs >}}

{{% tab "Azure CLI" %}}

1. **Storage Management** > **Azure Blob Storage** > [**Enable buckets**][304] (バケットを有効にする) に移動します。
2. Storage Management を有効にするストレージアカウントを選択します。
3. 表の下部に生成された CLI コマンドを [Azure Cloud Shell][301] で実行します。スクリプトを実行する前に、シェル環境を Bash に設定します。
4. スクリプトを実行した後、[**Confirm**](確認) をクリックし、Storage Management のメトリクスが利用可能になるまで 24-48 時間待ちます。

[301]: https://shell.azure.com
[302]: /ja/integrations/azure/#setup
[303]: https://learn.microsoft.com/en-us/azure/cloud-shell/get-started/classic?tabs=azurecli#select-your-shell-environment
[304]: https://app.datadoghq.com/storage-management?mConfigure=true&mView=azure

{{% /tab %}}

{{% tab "Azure Portal" %}}

監視する各ストレージアカウントについて、以下の手順に従ってください。

{{% collapse-content title="1. Blob インベントリポリシーを作成する" level="h4" expanded=false id="azure-portal-step1" %}}

1. Azure Portal で、[Storage Account](ストレージアカウント) に移動します。
2. [**Data management**](データ管理) > [**Blob inventory**](Blob インベントリ) に移動します。
3. [**Add**](追加) をクリックします。
4. ポリシーを構成します: 
   - [Name](名前): **datadog-storage-monitoring**
   - [Destination container](宛先コンテナー):
      - [**Create new**](新規作成) をクリックし、名前 `datadog-storage-monitoring` を入力します。
   - [Object type to inventory](インベントリ対象のオブジェクトの種類): [**Blob**]
   - [Schedule](スケジュール): [**Daily**](毎日)
   - [Blob types](Blob の種類): [**Block blobs**](ブロック Blob)、[**Append blobs**](追加 Blob)、[**Page blobs**](ページ Blob) を選択します。
   - [Subtypes](サブタイプ): [**Include blob versions**](Blob のバージョンを含める) を選択します。
   - [Schema fields](スキーマフィールド): [All](すべて) を選択するか、少なくとも以下が選択されていることを確認します: 
      [- **Name**]
      [- **Access tier**](アクセス層)
      [- **Last modified**](最終更新日時)
      [- **Content length**](コンテンツ長)
      [- **Server encrypted**](サーバー側で暗号化)
      [- **Current version status**](現在のバージョンの状態)
      [- **Version ID**](バージョン ID)
   - [Exclude prefix](除外するプレフィックス): datadog-storage-monitoring
5. [**Add**] をクリックします。

{{% /collapse-content %}}

{{% collapse-content title="2. ロールの割り当てを追加する" level="h4" expanded=false id="azure-portal-step2" %}}

1. Azure Portal で、[Storage Account] に移動します。
2. [**Data storage**](データストレージ) > [**Containers**](コンテナー) に移動します。
3. [**datadog-storage-monitoring**] コンテナーをクリックします。
4. 左側のメニューにある [**Access control (IAM)**](アクセス制御 (IAM)) をクリックします。
5. [**Add**] > [**Add role assignment**](ロールの割り当てを追加) をクリックします。
6. ロールの割り当てを入力します。
    - [Role](ロール): [**Storage Blob Data Reader**](ストレージ Blob データ閲覧者) を選択します。[**Next**](次へ) をクリックします。
    - [Assign access to](アクセスの割り当て先): [**User, group, or service principal**](ユーザー、グループ、またはサービスプリンシパル)。
    - [Members](メンバー): [**+ Select members**](+ メンバーを選択) をクリックし、App Registration を名前で検索して選択します。
    - **注**: これは Datadog Azure インテグレーションで設定された App Registration である必要があります。後で使うために、Client ID を控えておいてください。
7.  [**Review + assign**](確認と割り当て) をクリックします。

{{% /collapse-content %}}

### Datadog でストレージアカウントを有効にする{#enable-storage-accounts-in-datadog}

Blob インベントリポリシーとロールの割り当てを設定した後、Datadog で各ストレージアカウントを有効にします。Datadog UI または API のいずれかを使用します。

#### Datadog UI{#datadog-ui}

**Datadog** > **Storage Management** > **Azure Blob Storage** > [**Enable buckets**][401] に移動します。インベントリを有効にしたストレージアカウントを選択し、[**Confirm**] をクリックします。

#### API {#api}

[バケットの Storage Management を有効にする][402] エンドポイントを呼び出して、各ストレージアカウントを Storage Management に登録します。App Registration は、[Azure インテグレーション][403]を通じて Datadog に接続されている必要があります。

以下の `curl` コマンドを実行する前に、これらの環境変数を設定します: 
- `DD_SITE`: お使いの [Datadog サイト][404]、{{< region-param key="dd_site" code="true" >}}. 別のサイトの値を表示するには、このページのサイトセレクターを使用します。
- `DD_API_KEY`: Datadog の [API キー][405]。
- `DD_APP_KEY`: [**Cloud Inventory Write**](Cloud Inventory Write) [権限][407]を持つ Datadog の [アプリケーションキー][406]。

```bash
curl -X PUT "https://api.${DD_SITE}/api/v2/cloudinventoryservice/syncconfigs" \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -H "DD-APPLICATION-KEY: ${DD_APP_KEY}" \
  -d '{
    "data": {
      "id": "azure",
      "type": "cloud_provider",
      "attributes": {
        "azure": {
          "client_id": "<CLIENT_ID>",
          "tenant_id": "<TENANT_ID>",
          "subscription_id": "<SUBSCRIPTION_ID>",
          "resource_group": "<RESOURCE_GROUP>",
          "storage_account": "<STORAGE_ACCOUNT>",
          "container": "<INVENTORY_CONTAINER>"
        }
      }
    }
  }'
```

上記の `curl` コマンドを使用するには: 
- `<CLIENT_ID>` を、インベントリコンテナーに対する [**Storage Blob Data Reader**] ロールを持つ App Registration の [**Application (client) ID**](アプリケーション (クライアント) ID) に置き換えます。
- `<TENANT_ID>` を、その App Registration の [**Directory (tenant) ID**](ディレクトリ (テナント) ID) に置き換えます。
- `<SUBSCRIPTION_ID>` を、ストレージアカウントを含む Azure サブスクリプションの ID に置き換えます。
- `<RESOURCE_GROUP>` を、ストレージアカウントを含むリソースグループの名前に置き換えます。
- `<STORAGE_ACCOUNT>` を、Blob インベントリポリシーが設定されているストレージアカウントの名前に置き換えます。
- `<INVENTORY_CONTAINER>` を、Blob インベントリレポートの宛先コンテナーの名前に置き換えます(例: `datadog-storage-monitoring`)。Datadog はコンテナー全体からインベントリレポートを読み取ります。

すべてのフィールドが必須です。ストレージアカウントごとに 1 回リクエストを送信します。`200` レスポンスが返れば、そのストレージアカウントで Storage Management が有効になっていることを確認できます。

[401]: https://app.datadoghq.com/storage-management?mConfigure=true&mView=azure
[402]: /ja/api/latest/storage-management/#enable-storage-management-for-a-bucket
[403]: /ja/integrations/azure/#setup
[404]: /ja/getting_started/site/
[405]: /ja/account_management/api-app-keys/#api-keys
[406]: /ja/account_management/api-app-keys/#application-keys
[407]: /ja/account_management/rbac/permissions/

{{% /tab %}}
{{< /tabs >}}

### 検証{#validation}

セットアップを検証するには: 
1. 最初のインベントリレポートが生成されるまで待ちます。Storage Management のメトリクスが利用可能になるまで、24-48 時間かかる場合があります。
2. [**Infrastructure**](インフラストラクチャ) > [**Storage Management**][1] に移動し、[**Monitored buckets**](監視対象のバケット) を選択して、設定したストレージアカウントがエクスプローラーの一覧に表示されることを確認します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/storage-management