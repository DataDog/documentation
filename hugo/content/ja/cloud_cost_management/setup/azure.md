---
aliases:
- /ja/cloud_cost_management/azure/
further_reading:
- link: /cloud_cost_management/
  tag: ドキュメント
  text: クラウドコスト管理
- link: /cloud_cost_management/setup/aws
  tag: ドキュメント
  text: AWS の請求書に関するインサイトを得る
- link: /cloud_cost_management/setup/google_cloud
  tag: ドキュメント
  text: Google Cloud の請求書に関するインサイトを得る
- link: /cloud_cost_management/oracle
  tag: ドキュメント
  text: Oracle の請求書に関するインサイトを得る
title: Azure
---
## 概要 {#overview}

Datadog で Azure Cloud Cost Management を使用するには、Datadog Azure インテグレーションを構成し、Azure で **償却コスト**と **実コスト**のエクスポートを作成する必要があります。さらに、Datadog にはコンテナからエクスポートを読み取る権限が必要です。

Datadog は、サブスクリプション、リソースグループ、請求アカウントの各レベルでコストの可視性を提供します。Microsoft 顧客契約 (MCA) は、これら 3 つのスコープすべてで設定できます。アカウントの種類を確認するには、[Azure ドキュメント][10]を参照します。

<div id="unused-commitment-costs" class="alert alert-warning">
<strong>未使用の予約およびセービングプランのコスト</strong>
<p>Azure は、未使用の予約およびセービングプランのコストを請求アカウントのエクスポートに含めます。サブスクリプション、リソースグループ、EA 部門、MCA 請求書セクションなど、より狭いスコープのエクスポートにはこれらのコストが含まれないため、Datadog ではコミットメント利用率、未使用コスト、節約額のデータが不完全になります。コミットメントを追跡するには、請求アカウントのスコープでエクスポートを作成します。詳細については、Microsoft の <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/reservations/view-amortized-costs">償却済み特典コストのドキュメント</a>を参照します。</p>
</div>

<div class="alert alert-info">
<strong>従量課金 (PAYG) アカウント</strong>
<p>Datadog Cloud Cost Management には、Azure の <strong>実コスト</strong>と <strong>償却コスト</strong>のエクスポートが必要です。PAYG (Microsoft Online Services Program) サブスクリプションでは、通常、<strong>使用状況の詳細 (使用状況のみ)</strong>のエクスポートしか利用できないため、CCM 用に設定できません。Azure の各アカウントタイプで利用できるエクスポートタイプについては、Microsoft の <a href="https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-improved-exports">Cost Management エクスポートのドキュメント</a>を参照します。</p>
<p>サブスクリプションが従量課金 (PAYG) の場合は、次のいずれかの方法を検討します。</p>
<ul>
<li>必要なエクスポートタイプに対応する Microsoft 顧客契約 (MCA) またはエンタープライズ契約 (EA) に移行します。</li>
<li>Microsoft Azure サポートに問い合わせて、サブスクリプションで利用できるエクスポートタイプを確認してください。</li>
</ul>
<p>Datadog CCM のセットアップについて支援が必要な場合や、選択肢について相談したい場合は、<a href="/help/">Datadog サポート</a>にお問い合わせください。</p>
</div>

## セットアップ{#setup}

[API][13]、[Terraform][14] を使用するか、以下の手順に従って Datadog で直接セットアップできます。

{{% site-region region="us3" %}}
**注**: Datadog の **US3** サイトを使用している場合、Azure ポータルで [Datadog リソースメソッド][1]を使用して Datadog Azure Native インテグレーションをセットアップしている可能性があります。Cloud Cost Management をサポートするには、[アプリ登録を作成][2]する必要があります。


[1]: https://www.datadoghq.com/blog/azure-datadog-partnership/
[2]: /ja/integrations/azure/?tab=azurecliv20#setup
{{% /site-region %}}

### Azure インテグレーションを構成する{#configure-the-azure-integration}
[Setup & Configuration][3] に移動し、Azure アカウントを追加して、手順に従って Azure インテグレーションを構成します。

{{< tabs >}}

{{% tab "Terraform" %}}

{{< img src="cloud_cost/setup/azure_terraform_setup.png" alt="Terraform オプションが選択され、スコープとエクスポートの詳細を構成するためのステップ 1 とステップ 2 が展開された CCM セットアップページ" style="width:100%" >}}

### スコープタイプを選択する{#select-scope-type}

ドロップダウンを使用して、アカウントのスコープタイプを選択します。CCM は、請求アカウント、サブスクリプション、リソースグループのスコープタイプに対応しています。

### 作成するリソースを選択する{#select-the-resources-to-create}

Terraform 構成では、既存の Azure リソースに応じて次の 3 種類のセットアップに対応しています:

* **新規セットアップ**: {{< ui >}}Create storage account and container{{< /ui >}}を選択して、ストレージアカウント、コンテナ、コストエクスポートを作成します。
* **既存のストレージアカウントとコンテナ**: {{< ui >}}Create storage account and container{{< /ui >}}の選択を解除して {{< ui >}}Create cost exports{{< /ui >}}を選択し、既存のストレージを使用して新しいコストエクスポートを作成します。
* **既存のストレージアカウント、コンテナ、コストエクスポート**: 両方のオプションの選択を解除し、既存のストレージとコストエクスポートを使用します。

### スコープとエクスポートの詳細を構成する{#configure-the-scope-and-export-details}

構成に必要な以下の情報を入力します:

* {{< ui >}}Billing account or Subscription ID{{< /ui >}}: ステップ 1 で選択したスコープに応じた請求アカウント ID またはサブスクリプション ID。
* {{< ui >}}Resource group name{{< /ui >}}: 選択したスコープ内の既存のリソースグループの名前。Terraform のセットアップには、既存のリソースグループが必要です。
* {{< ui >}}Location{{< /ui >}}: リソースグループの Azure ロケーション。例: `East US 2`。
* {{< ui >}}Storage account and container name{{< /ui >}}: 作成対象として選択したリソースに応じた、新規または既存のストレージアカウントとコンテナの名前。
* {{< ui >}}Actual cost export name and path{{< /ui >}}: 実コストエクスポートの名前とパス。
* {{< ui >}}Amortized cost export name and path{{< /ui >}}: 償却コストエクスポートの名前とパス。
  * **注:** 次のプレフィックス形式はサポートされていません: 空のプレフィックス、`/` で始まるプレフィックス (`/` や `/cost` など)、`/` で終わるプレフィックス (`cost/` など)。途中に `/` を含むプレフィックスはサポートされています (`cost/hourly` など)。

### 生成された Azure リソースの Terraform HCL をコピーして変更を適用する{#copy-generated-azure-resource-terraform-hcl-and-apply-changes}

ステップ 2 のフィールドへの入力が完了すると、ステップ 3 が有効になり、生成された Terraform HCL が表示されます。指示に従い、このコードを使用して Terraform 構成ファイルを設定します。`terraform plan` または `terraform apply` の実行中に発生した問題を解決してから、CCM に戻ってコストエクスポートを構成します。

### Azure コンソールにアクセスしてエクスポートを構成する{#access-azure-console-to-configure-exports}

{{< img src="cloud_cost/setup/azure_toggle_file_partitioning.png" alt="両方のエクスポートでファイルパーティショニングを有効にする" style="width:50%" >}}

Azure コンソールのリンクを開いて、コストエクスポートの場所を確認します。必要に応じて、現在のスコープをエクスポートに適したスコープに変更します。実コストと償却コストの両方のエクスポートを選択し、File Partitioning がまだ有効でない場合は、{{< ui >}}Edit{{< /ui >}}をクリックして有効にします。

{{< img src="cloud_cost/run_now.png" alt="エクスポートのサイドパネルにある [Run Now](今すぐ実行) ボタンをクリックしてエクスポートを生成する" style="width:50%" >}}

File Partitioning の変更を保存し、{{< ui >}}Run Now{{< /ui >}}をクリックします。両方のエクスポートの実行が成功したら、CCM に戻ります。

### 生成された Datadog HCL をコピーして変更を適用する{#copy-generated-datadog-hcl-and-apply-changes}

{{< ui >}}Apply Datadog Terraform HCL{{< /ui >}} ステップの指示に従います。`terraform plan` または `terraform apply` の実行中に発生した問題を解決してから、CCM に戻ってアカウントの作成を確認します。

{{% /tab %}}

{{% tab "手動" %}}

{{< img src="cloud_cost/setup/azure_manual_setup.png" alt="Manual オプションが選択され、スコープタイプを構成して既存のエクスポートを選択するためのステップ 1 とステップ 2 が展開された CCM セットアップページ" style="width:100%" >}}

### コストエクスポートを生成する{#generate-cost-exports}

**実コスト**と **償却コスト**の 2 種類のデータのエクスポートを生成する必要があります。Datadog では、両方のエクスポートに同じストレージコンテナを使用することを推奨しています。

1. Azure ポータルの {{< ui >}}Tools{{< /ui >}} > {{< ui >}}Cost Management{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Configuration{{< /ui >}} の下にある [Cost Management | Configuration][5] に移動し、{{< ui >}}Exports{{< /ui >}}をクリックします。
  {{< img src="cloud_cost/azure_export_path.png" alt="ナビゲーションの [Exports](エクスポート) オプションが強調表示されている Azure ポータル" style="width:100%" >}}
2. 検索フィルターの横にあるエクスポートスコープを選択します。

   **注:** スコープは{{< ui >}}billing account{{< /ui >}}、{{< ui >}}subscription{{< /ui >}}、または{{< ui >}}resource group{{< /ui >}}である必要があります。
3. スコープを選択した後、{{< ui >}}Schedule export{{< /ui >}}をクリックします。

   {{< img src="cloud_cost/azure_exports_page.png" alt="エクスポートスコープとスケジュールボタンが強調表示されている Azure ポータル" style="width:100%" >}}

4. {{< ui >}}Cost and usage (actual + amortized){{< /ui >}}テンプレートを選択します
    {{< img src="cloud_cost/azure_new_export.png" alt="テンプレートと手動オプションが強調表示された新しいエクスポートページ" style="width:100%" >}}

5. 各エクスポートの{{< ui >}}Edit{{< /ui >}}をクリックし、以下の詳細を確認します。
    - 頻度: {{< ui >}}Daily export of month-to-date costs{{< /ui >}}
    - データセットバージョン:
      - サポートされているバージョン: `2021-10-01`、`2021-01-01`、`2020-01-01`
      - サポートされていないバージョン: `2019-10-01`
    {{< img src="cloud_cost/improved_export.png" alt="[Metric](メトリック): [Actual](実績)、[Export type](エクスポートタイプ): [Daily](日次)、[Dataset Version](データセットバージョン) が表示されているエクスポートの詳細" style="width:100%" >}}

6. 新しいエクスポートの [Export prefix](エクスポートプレフィックス) を入力します。例えば、既存のエクスポートとの競合を避けるために`datadog`と入力します。

7. {{< ui >}}Destination{{< /ui >}}タブで、以下の詳細を選択します。
    - ストレージタイプとして{{< ui >}}Azure blob storage{{< /ui >}}を選択します。
    - エクスポート用のストレージアカウント、コンテナ、およびディレクトリを選択します。
        - **注:** これらのフィールドには`.`のような特殊文字を使用しないでください。
        - **注:** 課金エクスポートはどのサブスクリプションにも保存できます。複数のサブスクリプションのエクスポートを作成する場合、Datadog はそれらを同じストレージアカウントに保存することを推奨します。エクスポート名は一意である必要があります。
    - 形式として{{< ui >}}CSV{{< /ui >}}または{{< ui >}}Parquet{{< /ui >}}を選択します。
    - 圧縮タイプを選択します。{{< ui >}}CSV{{< /ui >}}の場合、{{< ui >}}Gzip{{< /ui >}}と{{< ui >}}None{{< /ui >}}がサポートされています。{{< ui >}}Parquet{{< /ui >}}の場合、{{< ui >}}Snappy{{< /ui >}}と{{< ui >}}None{{< /ui >}}がサポートされています。
    - {{< ui >}}File partitioning{{< /ui >}}がオンになっていることを確認します。
    - {{< ui >}}Overwrite data{{< /ui >}}がオフになっていることを確認します。
        - **注:** Datadog は {{< ui >}}Overwrite data{{< /ui >}} 設定をサポートしていません。設定が以前にオンになっていた場合は、ディレクトリ内のファイルをクリーンアップするか、別のディレクトリに移動してください。

   {{< img src="cloud_cost/improved_export_destination_2.png" alt="[File partitioning](ファイルのパーティション分割) と [Overwrite data](データの上書き) の設定があるエクスポート先" >}}

8. {{< ui >}}Review + create{{< /ui >}}タブで、{{< ui >}}Create{{< /ui >}}を選択します。
9. {{< ui >}}Run Now{{< /ui >}}をクリックして、最初のエクスポートを手動で生成します。正常に完了するまで待ってから続行します。

{{< img src="cloud_cost/run_now.png" alt="エクスポートサイドパネルの [Run Now](今すぐ実行) ボタンをクリックしてエクスポートを生成" style="width:50%" >}}

### Datadog にエクスポートへのアクセス権を付与{#provide-datadog-access-to-your-exports}
エクスポートが保存されているストレージアカウントへの読み取りアクセス権を Datadog に付与します。

{{% collapse-content title="請求アカウント" level="h4" %}}

1. [Exports] タブで、エクスポートの [Storage Account](ストレージアカウント) をクリックして移動します。
2. [Containers](コンテナ) タブをクリックします。
3. 請求データが保存されているストレージコンテナを選択します。
4. {{< ui >}}Access Control (IAM){{< /ui >}}タブを選択し、{{< ui >}}Add{{< /ui >}}をクリックします。
5. {{< ui >}}Add role assignment{{< /ui >}}を選択します。
6. {{< ui >}}Storage Blob Data Reader{{< /ui >}}を選択し、{{< ui >}}Next{{< /ui >}}をクリックします。
7. これらの権限を、Datadog に接続したアプリ登録のいずれかに割り当てます。
    - {{< ui >}}Select members{{< /ui >}}をクリックし、アプリ登録の名前を選択して、{{< ui >}}Select{{< /ui >}}をクリックします。**注**: アプリ登録が一覧に表示されない場合は、利用可能なアプリ登録が UI の更新後に表示されるよう、名前の入力を開始します。
    - {{< ui >}}Review + assign{{< /ui >}}を選択します。

エクスポートが異なるストレージコンテナにある場合は、他のストレージコンテナに対して手順 1～7 を繰り返します。

{{% /collapse-content %}} 
{{% collapse-content title="サブスクリプションとリソースグループ" level="h4" %}}
1. [Exports] タブで、エクスポートの [Storage Account] をクリックして移動します。
2. [Containers] タブをクリックします。
3. 請求データが保存されているストレージコンテナを選択します。
4. {{< ui >}}Access Control (IAM){{< /ui >}}タブを選択し、{{< ui >}}Add{{< /ui >}}をクリックします。
5. {{< ui >}}Add role assignment{{< /ui >}}を選択します。
6. {{< ui >}}Storage Blob Data Reader{{< /ui >}}を選択し、{{< ui >}}Next{{< /ui >}}をクリックします。
7. これらの権限を、Datadog に接続したアプリ登録のいずれかに割り当てます。
    - {{< ui >}}Select members{{< /ui >}}をクリックし、アプリ登録の名前を選択して、{{< ui >}}Select{{< /ui >}}をクリックします。
    - {{< ui >}}Review + assign{{< /ui >}}を選択します。

エクスポートが異なるストレージコンテナにある場合は、他のストレージコンテナに対して手順 1～7 を繰り返します。
{{% /collapse-content %}}

### Cost Management Reader のアクセス権の構成{#configure-cost-management-reader-access}
**注:** スコープが {{< ui >}}Billing Account{{< /ui >}} である場合、このアクセスを構成する必要はありません。

1. [サブスクリプション][1]に移動し、サブスクリプション名をクリックします。
2. {{< ui >}}Access Control (IAM){{< /ui >}}タブを選択します。
3. {{< ui >}}Add{{< /ui >}}をクリックし、次に{{< ui >}}Add role assignment{{< /ui >}}をクリックします。
4. {{< ui >}}Cost Management Reader{{< /ui >}}を選択し、{{< ui >}}Next{{< /ui >}}をクリックします。
5. これらの権限をアプリ登録に割り当てます。

これにより、Microsoft Cost Management に基づく定期的なコスト計算が可能になり、コストの正確性を確保しやすくなります。

**注**: セットアップ後、Datadog でデータが安定するまでに 48～72 時間かかる場合があります。

[1]: https://portal.azure.com/#view/Microsoft_Azure_Billing/SubscriptionsBlade

{{% /tab %}}
{{< /tabs >}}



**注**: アプリ登録に対して適切な権限を持っていても、ネットワークが Datadog の webhook IP アドレスをブロックしている場合、権限に関連しているように見えるエラーが発生する可能性があります。

これを解決するには、`https://ip-ranges.` の `Webhooks` セクションにアクセスし、Datadog の webhook IP アドレスをネットワークの許可リストに追加します{{< region-param key="dd_site" code="true" >}}.

### Datadog での Cloud Cost の構成{#configure-cloud-cost-in-datadog}
[Setup & Configuration](セットアップと構成) に移動し、手順に従います。

### EA から MCA へのエクスポートの移行{#migrate-exports-from-an-ea-to-an-mca}

Azure は、Enterprise Agreement(企業契約、EA) から Microsoft Customer Agreement(マイクロソフト顧客契約、MCA) へのコストエクスポート定義を自動的に移行しません。詳細については、Microsoft の [MCA オンボーディングドキュメント][15]を参照します。

以下のプロセスは、課金アカウント、サブスクリプション、またはリソースグループのスコープを使用する Datadog 構成の過去の EA データを保持します。これには、既存のストレージ宛先と、Datadog で構成された同じ Azure アプリ登録を再利用する必要があります。

1. 実績 EA エクスポートと償却 EA エクスポートの両方について、以下の設定を記録します:
   * エクスポート名（大文字と小文字の区別を含む）
   * ストレージアカウント
   * ストレージコンテナ
   * ストレージディレクトリおよびエクスポートプレフィックス
   * データセットのバージョン、形式、および圧縮タイプ
   * Datadog Azure インテグレーションで使用されるアプリ登録 (`client_id` および `tenant_id`)
1. 最終的な EA 期間のエクスポートが実行された後、スケジュールされた EA エクスポートを無効にし、その定義は保持します。EA と MCA のスケジュールされたエクスポートが、同時に同じ宛先に書き込まれないようにしてください。
1. Datadog の Azure Cloud Cost Management 構成は、有効なまま変更しないでください。課金アカウントスコープの場合、Datadog は EA ID を保持します。
1. MCA がアクティブになった後、Terraform または Azure ポータルを使用して、対応する MCA スコープで実績エクスポートと償却エクスポートを再作成します。EA エクスポートから記録したエクスポート名、ディレクトリ、プレフィックスとともに、同じストレージアカウントとコンテナを使用します。
   * Terraform の場合は、[Terraform セットアップフロー][19]に従い、Azure リソースの HCL に関する手順まで進めます。新しい Datadog HCL を適用したり、既存の Cloud Cost Management 構成を置き換えたりしないでください。
   * Azure ポータルの場合は、[手動コストエクスポートの手順][17]に従います。
1. 既存のアプリ登録が、新しい MCA エクスポートに必要な権限を保持していることを確認してください: 
   * {{< ui >}}Storage Blob Data Reader{{< /ui >}} ストレージコンテナに対して。ストレージアカウントまたはコンテナが同じ名前で再作成された場合は、このロールを以前に構成したアプリ登録に再割り当てする必要があります。
   * {{< ui >}}Cost Management Reader{{< /ui >}} スコープがサブスクリプションまたはリソースグループの場合は、サブスクリプションに対して。

Datadog は、既存の宛先から過去の EA ファイルを読み取り続け、同じコスト履歴に MCA データを追加します。

<div class="alert alert-warning">
<strong>MCA スコープから EA の日付をバックフィルしない</strong>
<p>MCA エクスポートには、以前の EA のコストは含まれません。EA の日付範囲に対して 1 回限りの MCA エクスポートを実行すると、共有宛先に新しい空のマニフェストが書き込まれる可能性があります。Datadog は月ごとに最新のエクスポートを読み取るため、空のマニフェストによって、以前に取り込まれた EA データがゼロになる可能性があります。</p>
</div>

EA から MCA への移行後にデータをバックフィルするには、対象の日付に適用されていた契約を使用します: 

* MCA の発効日より前の日付については、以前の EA スコープから 1 回限りの実績エクスポートと償却エクスポートを実行します。
* MCA の発効日以降の日付については、MCA スコープから 1 回限りの実績エクスポートと償却エクスポートを実行します。

以前の EA スコープが利用できない場合は、Microsoft Support に連絡して履歴エクスポートをリクエストしてください。エクスポート名や宛先を変更した場合、または Datadog 構成を削除して再作成した場合は、[Datadog Support][16]に連絡してください。Datadog Support が構成を確認するまで、追加の 1 回限りのエクスポートやスケジュールされたエクスポートを作成しないでください。

### 履歴データの取得 {#getting-historical-data}

Azure は、エクスポートを作成した月からコストデータをエクスポートします。Datadog は、これらのエクスポートから最大 15 か月分の利用可能な履歴コストデータを自動的に取り込みます。Azure Cost Exports UI を使用して、最大 12 か月分の Azure コストデータを手動でバックフィルできます。

**注**: EA から MCA に移行した場合は、履歴エクスポートを実行する前に[移行手順][18]に従います。

1. 上記の **セットアップ**および **Datadog でのクラウドコストの構成**セクションの手順を完了します。
1. バックフィルを開始する前に、コストデータが Datadog に表示されるまで最大 24 時間待ち、連携がエンドツーエンドで機能していることを確認します。**注:** すでにセットアップが完了し、Datadog にコストデータが表示されている場合は、以下のバックフィル手順に直接進むことができます。
1. 各暦月について、**actual** (実績) レポートと **amortized** (償却) レポートを手動でエクスポートします。例: 2025-06 の場合: 
    1. エクスポートを編集
    2. [Export Type](エクスポートタイプ) を {{< ui >}}One-time export{{< /ui >}} に変更します
    3. {{< ui >}}From{{< /ui >}} を 2025-06-01 に設定します。**注:** これは月の初日でなければなりません。
    4. {{< ui >}}End{{< /ui >}} を 2025-06-30 に設定します。**注:** これは月の最終日でなければなりません。
    5. エクスポートを保存します。**注:** これによりエクスポートが自動的に実行されます。
    6. エクスポートの実行が完了するまで待ちます
1. 日次エクスポートを再開するには、**actual**と**amortized**の両方のエクスポートを元の状態に戻します。
    1. エクスポートを編集
    2. エクスポートタイプを{{< ui >}}Daily export of month-to-date costs{{< /ui >}}に変更します
    3. エクスポートを保存します

Datadog はこのデータを自動的に検出して取り込み、データは 24 時間以内に Datadog に表示されるはずです。

[Microsoft API][6]を使用するか、[Microsoft へのサポートチケット][7]を作成して、ストレージアカウントに履歴データを作成することもできます。ファイル構造とパーティショニングが、スケジュールされたエクスポートの形式に従っていることを確認してください。

### コストタイプ{#cost-types}

取り込まれたデータは、以下のコストタイプを使用して可視化できます: 

| コストタイプ            | 説明           |
| -------------------- | --------------------- |
| `azure.cost.amortized` | 適用された割引率に基づくコストに、割引期間中の使用量全体にわたる前払い額の配分を加えたもの (発生主義)。|
| `azure.cost.actual` | 使用時に請求された金額として表示されるコスト (現金主義)。実績コストには、個別に交渉された割引のほか、リザーブドインスタンスと Savings Plans による割引が、それぞれ別の料金タイプとして含まれます。|
| `azure.cost.discounted.ondemand` | 個別に交渉された割引を適用した後の、Azure が提供する定価に基づくコスト。真のオンデマンドコストを求めるには、このメトリクスを (1 - <negotiated_discount>) で割ります。例えば、すべての Azure 製品に一律 5% の割引が適用される場合、このメトリクスを .95 (1-.05) で割ると、真のオンデマンド価格が得られます。|

### 標準タグ {#out-of-the-box-tags}

Datadog は、複数のソースからのタグを使用して、Azure コストデータを自動的に拡充します。タグがコストデータにどのように適用されるかの包括的な概要については、[タグ][12]を参照してください。

以下の標準タグは、[使用量コストレポート][9]に由来し、コストデータを見つけて理解しやすくします。

| タグ名                         | タグの説明       |
| ---------------------------- | ----------------- |
| `accountname` | 明細項目に関連付けられたアカウント名。|
| `accountownerid` | 明細項目に関連付けられた所有者の ID。|
| `billingaccountid` | 明細項目に関連付けられた請求先アカウントの ID。|
| `billingaccountname` | 明細項目に関連付けられた請求先アカウント名。|
| `billingcurrency` | 請求先アカウントに関連付けられた通貨。|
| `billingperiod` | 請求の対象期間。このタグは、エクスポートに `billingperiod` 列が含まれている場合にのみ利用可能です。|
| `billingprofileid` | Enterprise Agreement の登録に固有の識別子。|
| `billingprofilename` | Enterprise Agreement の登録名。|
| `chargetype` | 明細項目に適用される料金の種類: `Usage`、`Purchase`、または `Refund`。|
| `consumedservice` | 明細項目に関連付けられているサービスの名前。|
| `costcenter` | コストを追跡するためにサブスクリプションに対して定義されたコストセンター。|
| `currency` | 請求先アカウントに関連付けられている通貨。|
| `frequency` | 料金が繰り返し発生するかどうかを示します。料金は、1 回限り (`OneTime`)、月単位または年単位で繰り返し発生する (`Recurring`)、使用量に基づく (`Usage`) のいずれかです。|
| `invoiceid` | 請求書 PDF に記載されている一意のドキュメント ID。|
| `invoicesectionid` | MCA 請求書セクションの ID。|
| `invoicesectionname` | エンタープライズ契約 (EA) 部門の名前。|
| `isazurecrediteligible` | `true`料金が Azure クレジットで支払い可能かどうか。|
| `location` | リソースが実行されているデータセンターの場所。|
| `metercategory` | この使用量が属する最上位サービス (`Networking` など)。|
| `meterid` | メーターの一意の ID。|
| `metername` | 明細項目の使用状況の詳細 (`L8s v2` または `General Purpose Data Stored` など)。|
| `meterregion` | 場所に基づいて価格設定されるサービスのデータセンターの場所 (`West US 2` など)。`resourcelocation` を使用して、`N/A` なしで場所データを表示します。|
| `metersubcategory` | メーターのサブ分類カテゴリの名前 (`General Purpose - Storage` など)。`metername` または `metercategory` を使用して、`N/A` なしで最上位の分類を表示します。|
| `offerid` | 購入したオファーの名前。|
| `partnumber` | 特定のメーター価格を取得するために使用される ID。|
| `planname` | マーケットプレイスを通じて購入された場合のマーケットプレイスプラン名。|
| `previousinvoiceid` | この明細項目が返金である場合の元の請求書への参照。|
| `pricingcurrency` | 交渉価格に基づく料金算定に使用される通貨。|
| `pricingmodel` | 使用状況の種類 (`Reservation` など)。|
| `productid` | 特定の Azure 製品の識別子。|
| `productname` | VM やディスクの種類、リージョンなど、詳細レベルでの Azure 製品名。|
| `productorderid` | 製品注文の ID。`productname` を使用して、`N/A` なしで最上位の製品情報を確認します。|
| `productordername` | 製品注文の名前。`productname` を使用して、`N/A` なしで最上位の製品情報を確認します。|
| `publishername` | マーケットプレイスサービスのパブリッシャー。|
| `publishertype` | パブリッシャーの種類: Microsoft 顧客契約アカウントの場合は `Microsoft`、エンタープライズ契約アカウントの場合は `Azure`。|
| `reservationid` | 購入された予約インスタンスの ID。`N/A` の値が表示される場合、これらは `OnDemand` リソースであり、`pricingmodel` タグを使用して確認できます。|
| `reservationname` | 購入された予約インスタンスの名前。`N/A` の値が表示される場合、これらは `OnDemand` リソースであり、`pricingmodel` タグを使用して確認できます。|
| `resourcegroup` | リソースが含まれるリソースグループの名前です。すべての料金がリソースグループにデプロイされたリソースから発生するわけではありません。|
| `resourceid` | Azure リソースの ID です。|
| `resourcelocation` | リソースが実行されているデータセンターの場所 (`westus2` など) です。|
| `resourcename` | リソースの名前です。すべての料金がデプロイされたリソースから発生するわけではありません。|
| `resourcetype` | Azure リソースのタイプ。|
| `servicefamily` | サービスが属するサービスファミリー (`Compute` など)。タグ `consumedservice` には、インフラストラクチャタイプに関するより詳細な情報が含まれています。|
| `subscriptionid` | Azure サブスクリプションの ID。|
| `subscriptionname` | Azure サブスクリプションの名前。|
| `term` | Savings Plan の期間または契約期間を月単位で示します (`12` など)。|
| `unitofmeasure` | サービスの課金単位。たとえば、コンピューティングサービスは 1 時間単位で課金されます。|


#### コストとオブザーバビリティの相関関係 {#cost-and-observability-correlation}

インフラストラクチャの変更がどのようにコストに影響するかを理解し、コストが変動する理由を特定し、コストとパフォーマンスの両面でインフラストラクチャを最適化するには、オブザーバビリティデータと併せてコストを確認することが重要です。Datadog は、主要な Azure 製品のコストデータに `name` タグを追加し、オブザーバビリティメトリクスとコストメトリクスの相関付けを簡素化します。

たとえば、各 Azure VM のコストと使用率を表示するには、`azure.cost.amortized` と `azure.vm.network_in_total` (またはその他の VM メトリクス) を使用してテーブルを作成し、`name` でグループ化します。または、ストレージの使用量とコストを並べて表示するには、`metercategory:Storage` で絞り込み、`name` でグループ化した `azure.storage.transactions` と `azure.cost.amortized` をグラフ化します。

## 詳細情報 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]:  https://www.datadoghq.com/blog/azure-datadog-partnership/
[2]:  https://docs.datadoghq.com/ja/integrations/azure/?tab=azurecliv20#setup
[3]:  https://app.datadoghq.com/cost/setup
[4]:  https://app.datadoghq.com/integrations/azure
[5]:  https://portal.azure.com/#view/Microsoft_Azure_CostManagement/Menu/~/config
[6]:  https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-export-acm-data?tabs=azure-cli
[7]:  https://support.microsoft.com
[8]:  https://learn.microsoft.com/en-us/azure/cost-management-billing/costs/tutorial-improved-exports
[9]:  https://learn.microsoft.com/en-us/azure/cost-management-billing/understand/download-azure-daily-usage
[10]: https://docs.azure.cn/en-us/cost-management-billing/manage/resolve-past-due-balance#check-the-type-of-your-account
[12]: /ja/cloud_cost_management/tags
[13]: /ja/api/latest/cloud-cost-management/#create-cloud-cost-management-azure-configs
[14]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/azure_uc_config
[15]: https://learn.microsoft.com/en-us/azure/cost-management-billing/microsoft-customer-agreement/onboard-microsoft-customer-agreement
[16]: /ja/help/
[17]: ?tab=manual#generate-cost-exports
[18]: #migrate-exports-from-an-ea-to-an-mca
[19]: ?tab=terraform