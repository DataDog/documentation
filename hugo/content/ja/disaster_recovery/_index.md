---
aliases:
- /ja/agent/guide/datadog-disaster-recovery/
further_reading:
- link: https://www.datadoghq.com/blog/ddr-mitigates-cloud-provider-outages/
  tag: ブログ
  text: Datadog Disaster Recovery によるクラウドプロバイダーの障害の影響軽減
site_support_id: datadog_disaster_recovery
title: Datadog Disaster Recovery
---
{{< callout header="限定提供" url="#" btn_hidden="true" >}}
Datadog Disaster Recovery は現在、限定的に提供されています。貴社で利用可能かどうかについては、Datadog のアカウントチームにお問い合わせください。
{{< /callout >}}

Datadog Disaster Recovery (DDR) は、クラウドプロバイダーのリージョンや、そのリージョン内の Datadog サービスに障害が発生した場合でも、オブザーバビリティを維持します。DDR を使用すると、あらかじめ別のリージョンにセカンダリの Datadog 組織を構成し、そこにリソースをレプリケートしておくことができます。フェイルオーバーを実行すると、セカンダリサイトにはチームが必要とするダッシュボード、モニター、ユーザーがすでに用意されています。

DDR はアクティブ・パッシブモデルを採用しており、セカンダリサイトは同期された状態を維持しながら、お客様がフェイルオーバーを実行するまではパッシブ状態にとどまります。フェイルオーバーは自動的には行われず、切り替えのタイミングはお客様が選択します。

また、DDR では定期的にディザスタリカバリ訓練を実施して障害からの復旧能力をテストし、ビジネス上の要件や規制上のコンプライアンス要件への対応に役立てることができます。

## DDR の仕組み {#how-ddr-works}

DDR は 2 つの独立した部分で構成されています。フェイルオーバーには両方が必要です。

* **組織の同期**: Datadog は、ダッシュボード、モニター、ユーザー、ノートブック、その他のリソースを、プライマリ組織から別のリージョンにあるセカンダリ組織へ定期的にレプリケートします。セカンダリ組織の作成、SSO の設定、クラウドインテグレーションのセットアップなど、初期設定はお客様が行います。
* **トラフィックのフェイルオーバー**: プライマリリージョンが利用できない場合、Agent やその他のテレメトリソースはセカンダリリージョンにデータを送信する必要があります。Datadog では、このトラフィックをリダイレクトするために、お客様主導の DNS フェイルオーバーを推奨しています。その他のフェイルオーバーオプションについては、Datadog のアカウントチームにお問い合わせください。

## DDR のサポート対象 {#what-ddr-supports}

| カテゴリ | サポート対象 | サポート対象外 |
|----------|-----------|---------------|
| テレメトリー | APM トレース、ログ、メトリクス、プロセス、プロファイリング、および Synthetic Monitoring | その他のテレメトリータイプ (RUM など) |
| アセットと構成 | ユーザー、ロール、ダッシュボード、モニター、ログ構成、および [Datadog Sync CLI でサポートされている][6]その他のリソース | Cloud SIEM の検出ルールとシグナルの構成、Observability Pipelines の構成 (パイプライン、プロセッサ、送信先) |
| インテグレーション | Agent およびクラウドインテグレーション (AWS、Azure、Google Cloud) | 組織間でのインテグレーション設定と認証情報の自動同期。|

**インテグレーションのセットアップ**: セカンダリ組織でインテグレーションと認証情報を手動で構成する必要があります。[クラウドインテグレーションの構成](#set-up-cloud-integrations)を参照してください。

## 前提条件 {#prerequisites}

必要なDatadog Agentの最小バージョンは、使用する製品によって異なります。

|サポートされているテレメトリー |サポートされている製品          |必要なAgentバージョン | 
|--------------------|----------------------------|-----------------------|
|ログ                |ログ                        | v7.54+                |
|メトリクス             |Infrastructure Monitoring   | v7.54+                |
|トレース              |APM                         | v7.68+                |

使用するサポート対象の Agent 以外の各テレメトリーソースについて、DNS キャッシュと接続再利用の動作を検証します。設定のガイダンスについては、[Recommended Settings for DNS Failover][14] を参照します。

**顧客主導の DNS フェイルオーバーの要件**: テレメトリーは、そのタイプ、ソース、およびインテークパスが本書でサポート対象として記載されている場合にのみサポートされます。ソースは、Datadog に委任されたドメインにテレメトリーを送信し、DNS を再解決して宛先の変更を取得する必要があります。DNS を再解決しない、または DNS を無期限にキャッシュするソースはサポートされていません。

## セットアップ {#setup}

Datadog Disaster Recovery を有効にするには、以下の手順に従います。手順について不明な点がある場合は、[Customer Success Manager][8] または [Datadog Support][9] にお問い合わせください。

### 1. セカンダリ組織を作成してリンクする {#1-create-and-link-your-secondary-organization}

{{% collapse-content title="1\.セカンダリ組織を作成する" level="h4" %}}

プライマリ組織とは異なるリージョンおよびデータセンターにある Datadog サイトで、新しい Datadog 組織に [サインアップ][10] します。これにより、地理的な分離が実現します。

この組織はスタンドアロンである必要があり、他の組織の子組織であってはなりません。利用可能なサイトについては、[Datadogサイトリスト][11]を参照してください。Datadog のアカウントチームと連携して、組織に適したセカンダリサイトを決定します。

{{% /collapse-content %}}

{{% collapse-content title="2\.同期専用のサービスアカウントを作成する" level="h4" id="syncing-data" %}}

Datadog は、オープンソースの [datadog-sync-cli][5] ツールを使用して、お客様に代わってリソースの同期を管理します。このツールは、ダッシュボード、モニター、ユーザー、ノートブック、および [その他のサポートされているリソースタイプ][6] を、プライマリ組織からセカンダリ組織へスケジュールに従ってレプリケートします。

マネージド同期のためにセカンダリ組織で Datadog の [サービスアカウント][7] を作成し、その UUID を Datadog のアカウントチームと共有します。

同期されたリソースは、可能な場合、元の所有者にマッピングされたユーザーの下でプロビジョニングされます。それができない場合は、サービスアカウントの下でプロビジョニングされます。

{{% /collapse-content %}}

{{% collapse-content title="3\.組織の詳細をDatadogと共有する" level="h4" %}}

新しい組織の名前と詳細を Datadog のアカウントチームと共有します。

Datadog は、新しい組織をセカンダリフェイルオーバー組織として構成し、同期プロセスを開始します。同期が開始されたという確認を待ちます。

{{% /collapse-content %}}

{{% collapse-content title="4\.組織 ID を取得し、組織をリンクする" level="h4" %}}

<div class="alert alert-info">セキュリティ上の理由から、Datadog がお客様に代わって組織をリンクすることはできません。</div>

Datadog のアカウントチームが同期の開始を確認した後:

1. プライマリ組織の [アプリケーションキー][13] に [`disaster_recovery_status_write` scope][12] を追加します。

1. [List your managed organizations][1] エンドポイントを使用して、プライマリ組織とセカンダリ組織のパブリック ID を取得します。

1. プレースホルダーを適切な値に置き換えて、以下のコマンドを実行します:

    ```shell
    export PRIMARY_DD_API_KEY=<PRIMARY_ORG_API_KEY>
    export PRIMARY_DD_APP_KEY=<PRIMARY_ORG_APP_KEY>
    export PRIMARY_DD_API_URL=<PRIMARY_ORG_API_SITE>

    export DDR_ORG_ID=<DDR_ORG_PUBLIC_ID>
    export PRIMARY_ORG_ID=<PRIMARY_ORG_PUBLIC_ID>
    export USER_EMAIL=<USER_EMAIL>
    export CONNECTION='{"data":{"id":"'${PRIMARY_ORG_ID}'","type":"hamr_org_connections","attributes":{"TargetOrgUuid":"'${DDR_ORG_ID}'","HamrStatus":1,"ModifiedBy":"'${USER_EMAIL}'", "IsPrimary":true}}}'

    curl -v -H "Content-Type: application/json" -H \
    "dd-api-key:${PRIMARY_DD_API_KEY}" -H \
    "dd-application-key:${PRIMARY_DD_APP_KEY}" --data "${CONNECTION}" --request POST ${PRIMARY_DD_API_URL}/api/v2/hamr
    ```

組織をリンクした後、セカンダリ組織にのみ DDR バナーが表示されます。

{{% /collapse-content %}}

### 2. アクセス、インテグレーション、同期を設定する {#2-configure-access-integrations-and-sync}

{{% collapse-content title="1\.セカンダリ組織のシングルサインオン (SSO) を設定する" level="h4" %}}

Datadog は、障害発生時にすべてのユーザーがセカンダリ組織にログインできるよう、SSO の使用を推奨します。セカンダリ組織の [[Organization Settings][2]](組織設定) に移動し、ユーザー向けに [SAML][3] または Google Login を設定します。

マネージド同期は、プライマリ組織からセカンダリ組織へユーザーアカウントを複製します。Datadog は、フェイルオーバー時にパスワードをリセットせずにユーザーがセカンダリ組織にアクセスできるよう、[Just-in-Time provisioning with SAML][4] の設定を推奨します。

{{% /collapse-content %}}

{{% collapse-content title="2\.クラウドインテグレーションを設定する" level="h4" id="set-up-cloud-integrations" %}}

AWS や Google Cloud などのクラウドインテグレーションは、クラウドプロバイダーの API を通じてデータを収集します。それらのフェイルオーバーは、DNS フェイルオーバーとは別個のものです。

インシデント発生前に、サポートされている各インテグレーションを、その設定と認証情報を含めてプライマリ組織とセカンダリ組織の両方で構成します。通常運用時、Datadog はプライマリ組織のインテグレーションを通じてのみデータを収集します。

<div class="alert alert-danger">クラウドインテグレーションをセカンダリ組織にフェイルオーバーすると、フェイルオーバーが継続している間、プライマリ組織でのすべてのクラウドインテグレーションのデータ収集が停止します。クラウドインテグレーションのフェイルオーバーは、実際のフェイルオーバーの一環としてのみ実行します。</div>

{{% /collapse-content %}}

{{% collapse-content title="3\.アクセスと同期されたリソースを確認する" level="h4" %}}

同期の設定が完了したら、以下を確認します。

- セカンダリ組織にアクセスできること。
- ユーザー、ロール、ダッシュボード、モニター、およびログ設定がプライマリ組織からコピーされていること。

{{% /collapse-content %}}

### 3. DNS ベースのフェイルオーバーを設定する {#3-set-up-dns-based-failover}

{{% collapse-content title="1\.お客様主導の DNS フェイルオーバーを設定する" level="h4" id="set-up-customer-initiated-dns-failover" %}}

お客様主導の DNS フェイルオーバーでは、所有する DNS レコードを使用して、フェイルオーバーのタイミングと場所を直接制御できます。フェイルオーバー時に Datadog との調整が不要なため、DDR フェイルオーバーを開始する方法として推奨されます。お客様主導の DNS フェイルオーバーが組織に適していない場合は、Datadog のアカウントチームに代替案についてお問い合わせください。

お客様主導の DNS フェイルオーバーは、2 段階の DNS 委任を通じて機能します。

- Datadog からお客様のドメインへの委任: `<CUSTOMER>.mrf.datadoghq.com` → `CNAME` → `datadog.<YOUR_DOMAIN>`
- アクティブなデータセンターを指すお客様のドメインのレコード: `datadog.<YOUR_DOMAIN>` → `CNAME` → `mrf.<DATA_CENTER>.datadoghq.com`

2 段階の DNS 委任を設定するには、次の手順を実行します。

1. DNS プロバイダーで `CNAME` レコード(例: `datadog.<YOUR_DOMAIN>`)を作成します。
1. このレコードをプライマリ Datadog データセンターのエンドポイントに向けます。Datadog アカウントチームが、組織で利用可能なデータセンターエンドポイントのリストを提供します。
1. 選択したドメインを Datadog アカウントチームと共有し、Datadog 側で最初の `CNAME` 委任を設定できるようにします。

{{% /collapse-content %}}

{{% collapse-content title="2\.Agents およびその他のテレメトリソースの設定" level="h4" id="optimize-dns-configurations" %}}

フェイルオーバーの速度は、DNS レコードの生存時間(TTL)と、Agents やその他のテレメトリソースが DNS の変更を検知する速さによって決まります。DNS キャッシングと接続の再利用を組み合わせて設定し、目標復旧時間(RTO)の達成に役立てます。

1. 標準の Datadog [サイト URL][11]の代わりに、Datadog が委任したドメイン(`<CUSTOMER>.mrf.datadoghq.com`)をインテークエンドポイントとして使用するよう、Agents とその他のテレメトリソースを設定します。
1. [DNS フェイルオーバーの推奨設定][14]を適用して、DNS キャッシングと接続の再利用を設定します。
1. 実際のフェイルオーバーで利用する前に、Datadog アカウントチームとともにエンドツーエンドの DNS チェーンを検証します。

{{% /collapse-content %}}

{{% collapse-content title="3\.DNS フェイルオーバーのテスト" level="h4" %}}

Datadog では、実際のインシデントで必要になる前に、計画的な訓練で DNS フェイルオーバーの設定を検証することを推奨しています。この訓練中はクラウドインテグレーションをフェイルオーバーしないでください。

1. `CNAME` レコードを更新し、セカンダリ Datadog データセンターのエンドポイントを指すようにします(例: `mrf.us5.datadoghq.com` から `mrf.us3.datadoghq.com` へ)。DNS フェイルオーバーを開始するために Datadog と調整を行う必要はありません。
1. 新しいテレメトリがセカンダリ組織に表示されることを確認します。
1. `CNAME`レコードの値を元の値に戻してロールバックします。
1. プライマリ組織で新しいテレメトリの受信が再開されたことを確認します。

Datadog では、この訓練を少なくとも年に 1 回、および DNS プロバイダーやテレメトリパイプラインに重大な変更があった後に実施することを推奨しています。

{{% /collapse-content %}}

## インシデント発生時のフェイルオーバー {#fail-over-during-an-incident}

DNS フェイルオーバーの設定を完了しテストした後、インシデント発生時にフェイルオーバーを実行できます。フェイルオーバーの手順

1. `CNAME` レコードを更新し、セカンダリ Datadog データセンターのエンドポイントを指すようにします(例: `mrf.us5.datadoghq.com` から `mrf.us3.datadoghq.com` へ)。DNS フェイルオーバーを開始するために Datadog と調整を行う必要はありません。
1. サポートされているクラウドインテグレーションを使用している場合は、セカンダリ組織の {{< ui >}}Disaster Recovery{{< /ui >}} に移動し、{{< ui >}}Fail over your integrations{{< /ui >}} をクリックします。Datadog はプライマリ組織でのインテグレーションデータの収集を停止し、セカンダリ組織での収集を開始します。
1. 新しいテレメトリがセカンダリ組織に表示されることを確認します。

プライマリリージョンが利用可能になり、戻る準備ができたら、`CNAME` レコードの値を元に戻します。プライマリ組織で新しいテレメトリの受信が再開されたことを確認します。

クラウドインテグレーションをフェイルオーバーした場合は、セカンダリ組織の {{< ui >}}Disaster Recovery{{< /ui >}} に戻り、同じボタンを使用してインテグレーションデータの収集をプライマリ組織に切り替えます。Datadog はプライマリ組織での収集を再開し、セカンダリ組織での収集を停止します。新しいインテグレーションデータがプライマリ組織に表示されることを確認します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/api/latest/organizations/list-your-managed-organizations/
[2]: https://app.datadoghq.com/organization-settings/users
[3]: /ja/account_management/saml/
[4]: /ja/account_management/saml/#just-in-time-jit-provisioning
[5]: https://github.com/DataDog/datadog-sync-cli
[6]: https://github.com/DataDog/datadog-sync-cli#supported-resources
[7]: /ja/account_management/org_settings/service_accounts/
[8]: mailto:success@datadoghq.com
[9]: https://www.datadoghq.com/support/
[10]: https://app.datadoghq.com/signup
[11]: /ja/getting_started/site#access-the-datadog-site
[12]: /ja/account_management/guide/secure-configuration/#audit-and-compliance
[13]: /ja/account_management/api-app-keys#application-keys
[14]: /ja/disaster_recovery/recommended_settings