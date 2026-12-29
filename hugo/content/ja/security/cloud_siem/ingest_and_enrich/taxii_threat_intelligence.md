---
description: Cloud SIEM を TAXII 2.1 サーバーに接続して、Datadog が脅威インテリジェンスコレクションをスケジュールに従ってポーリングし、そのインジケーターを使用してログをエンリッチできるようにします。
disable_toc: false
further_reading:
- link: /security/cloud_siem/ingest_and_enrich/threat_intelligence/
  tag: ドキュメント
  text: 独自の脅威インテリジェンスを Cloud SIEM に取り込む
- link: /security/cloud_siem/ingest_and_enrich/stix_threat_intelligence/
  tag: ドキュメント
  text: STIX 脅威インテリジェンスの取り込み
- link: /security/cloud_siem/triage_and_investigate/ioc_explorer/
  tag: ドキュメント
  text: IOC Explorer によるインジケーターの調査
title: TAXII 脅威インテリジェンスの取り込み
---
## 概要 {#overview}

脅威インテリジェンスプロバイダーまたは脅威インテリジェンスプラットフォーム (TIP) が [TAXII 2.1][1] サーバーを通じてインジケーターを公開している場合、Cloud SIEM をそのサーバーに直接接続できます。Datadog は、選択したコレクションをスケジュールに従ってポーリングし、そのインジケーターを使用して [ログをエンリッチ][2] します。

クライアント証明書 (mTLS)、ベアラートークン、OAuth はサポートされていません。TAXII サーバーは基本認証を使用するか、認証を使用しない必要があります。

代わりに独自のスクリプトやジョブからインジケーターをプッシュする場合は、[STIX 脅威インテリジェンスの取り込み][3] を参照します。

## 仕組み {#how-it-works}

TAXII サーバーは 1 つ以上のコレクションをホストしており、各コレクションは STIX 2.1 オブジェクトのフィードです。サーバーとそのコレクションを追加した後: 

1. Datadog は、ポーリングが有効な各コレクションをそれぞれに設定した間隔でポーリングし、新しいオブジェクトを増分的に取得します。
2. Datadog は、ポーリングが有効な間、コレクションのインジケーターを使用してログをエンリッチします。

バックログが大きいコレクションの場合、最初の同期を完了するまでに数回のポーリングサイクルが必要になることがあります。エンリッチメントは、インジケーターが利用可能になった後に Cloud SIEM が受信したログに適用されます。

各組織は、一度に最大 20 個のコレクションでポーリングを有効にできます。その制限を超えてコレクションを追加することは可能ですが、その場合はスケジュールされたポーリングを無効にしておく必要があります。制限に達した後にコレクションでポーリングを有効にするとエラーが返され、別のコレクションのポーリングを無効にするまで、そのコレクションのポーリングは無効のままになります。

### インジケーターの処理 {#indicator-handling}

| インジケータータイプ | STIX パターンオブジェクト |
|---|---|
| IP アドレス | `ipv4-addr`、`ipv6-addr` |
| ドメイン | `domain-name` |
| SHA-256 ファイルハッシュ | `file:hashes.'SHA-256'` |

Datadog は他のインジケータータイプをスキップします。Datadog は STIX パターン内の `=` と `IN` の比較から正確な値を抽出し、`OR` 式も受け入れて、各値を個別のインジケーターとしてインポートします。角括弧で囲まれた式の間の `AND`、否定、範囲、ワイルドカードマッチング、正規表現マッチング、サブネット関係、存在チェック、時間修飾子、および `FOLLOWEDBY` はサポートされていません。Datadog は、サポートされていない式を含むパターンを持つすべてのインジケーターをスキップします。

オプションの `valid_until` フィールドでインジケーターの有効期限を設定すると、Datadog はその時刻を過ぎた後にインジケーターを削除します。`valid_until` なしで公開されたインジケーターは、自動的に期限切れになりません。

`"revoked": true` 付きで公開されたインジケーターは、参照テーブルから削除されます。

## 前提条件 {#prerequisites}

- 組織で Cloud SIEM が有効になっていること
- 以下の [権限][5] のいずれか、または両方: 
  - TAXII サーバーとコレクションを表示するための Integrations Read 権限
  - それらを追加、変更、または削除するための Integrations Manage 権限
- TIP から: サーバーの API ルート URL、サーバーで必要な場合の認証情報、取り込む各コレクションの UUID

## TAXII サーバーを追加する {#add-a-taxii-server}

<div class="alert alert-info">
<ul>
<li>保存する前に、サーバー名、API ルート URL、および認証方法を確認してください。保存後にこれらを変更することはできません。</li>
<li>保存された認証情報は表示できませんが、後で置き換えることは可能です。<a href="#replace-credentials">認証情報の置き換え </a>を参照します。</li>
<li>Datadog は、サーバーの保存時ではなく、最初に有効化されたコレクションのポーリング時に API ルート URL と認証情報を検証します。</li>
</ul>
</div>

1. Datadog で {{< ui >}}Integrations{{< /ui >}} に移動し、{{< ui >}}TAXII{{< /ui >}} タイルを開きます。
1. {{< ui >}}Configure{{< /ui >}} をクリックし、{{< ui >}}New{{< /ui >}} をクリックします。
1. サーバーの {{< ui >}}Name{{< /ui >}} を入力します。たとえば、`Production threat intelligence` です。
1. {{< ui >}}TAXII API root URL{{< /ui >}} を入力します。たとえば、`https://taxii.example.com/api/taxii2/` です。URL は HTTPS を使用する必要があります。
1. {{< ui >}}Authentication{{< /ui >}} で、{{< ui >}}Basic authentication{{< /ui >}} または {{< ui >}}None{{< /ui >}} を選択します。基本認証の場合は、プロバイダーから提供された {{< ui >}}Username or API token{{< /ui >}} と {{< ui >}}Password{{< /ui >}} を入力します。プロバイダーが単一の API トークンを発行している場合は、それを {{< ui >}}Password{{< /ui >}} に入力します。
1. {{< ui >}}Save{{< /ui >}} をクリックします。

## コレクションの追加 {#add-a-collection}

1. {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}} に移動し、{{< ui >}}TAXII servers{{< /ui >}} リストからサーバーを選択して、{{< ui >}}Add Collection{{< /ui >}} をクリックします。
1. {{< ui >}}Collection UUID{{< /ui >}} と {{< ui >}}Display name{{< /ui >}} を入力します。Datadog はサーバーのコレクションを自動的に検出しないため、プロバイダーから UUID を取得します。
1. {{< ui >}}Initial lookback (days){{< /ui >}} を設定します。デフォルトは 30 日です。ルックバックはオブジェクトがコレクションに追加された時点に基づいており、後から変更することはできません。
1. {{< ui >}}Polling interval{{< /ui >}} として、30 分、1 時間 (デフォルト)、6 時間、または 24 時間を選択します。
1. すぐに取り込みを開始するには、{{< ui >}}Enable scheduled polling{{< /ui >}} を選択したままにします。
1. {{< ui >}}Add Collection{{< /ui >}} をクリックします。

## コレクションのステータス {#collection-status}

Datadog は、サーバーのページの {{< ui >}}Collections{{< /ui >}} テーブルに各コレクションのステータスを表示します ({{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}} の順に移動し、サーバーを選択します)。

| ステータス | 意味 |
|---|---|
| {{< ui >}}Healthy{{< /ui >}} | 直近のポーリングが成功しました。|
| {{< ui >}}Pending{{< /ui >}} | ポーリングは有効ですが、まだポーリングが完了していません。|
| {{< ui >}}Error{{< /ui >}} | 直近のポーリングが失敗したか、ポーリング間隔の 2 倍の時間が経過してもポーリングが成功していません。|
| {{< ui >}}Not polling{{< /ui >}} | ポーリングは無効になっています。 |
| {{< ui >}}Enabling{{< /ui >}}, {{< ui >}}Disabling{{< /ui >}} | ポーリングの変更が適用されています。|
| {{< ui >}}Deleting{{< /ui >}} | コレクションとそのインジケーターが削除されています。|
| {{< ui >}}Delete failed{{< /ui >}} | 削除が完了しませんでした。コレクションを再度削除して、やり直します。|

サーバーは、少なくとも 1 つのコレクションが正常な場合は {{< ui >}}Healthy{{< /ui >}}、正常なコレクションがなく、少なくとも 1 つにエラーがある場合は {{< ui >}}Error{{< /ui >}}、それ以外の場合は {{< ui >}}Pending{{< /ui >}} となります。

## ポーリングの無効化または有効化{#disable-or-enable-polling}

サーバーのページ ({{< ui >}}Integrations{{< /ui >}} > {{< ui >}}TAXII{{< /ui >}} > {{< ui >}}Configure{{< /ui >}}) で、{{< ui >}}Collections{{< /ui >}} テーブルの {{< ui >}}Poll{{< /ui >}} 列にあるトグルを使用して、ポーリングを無効または有効にします。
- 無効にするとポーリングが停止し、インジケーター自体を削除せずに、コレクションのインジケーターが Cloud SIEM のエンリッチメントから除外されます。
- 有効にするとポーリングが再開され、エンリッチメントが復元されます。有効なコレクションは、20という制限数に含まれます。

## 資格情報を置換{#replace-credentials}

基本認証を使用するサーバーの場合: 
1. [{{< ui >}}Integrations{{< /ui >}}] > [{{< ui >}}TAXII{{< /ui >}}] > [{{< ui >}}Configure{{< /ui >}}] に移動し、サーバーを選択してから、[{{< ui >}}Replace Credentials{{< /ui >}}] をクリックします。
1. 新しいユーザー名とパスワードをそれぞれ省略せずに入力します。
1. [{{< ui >}}Save{{< /ui >}}] をクリックします。

新しい資格情報は、次回のポーリングから適用されます。資格情報が無効な場合、サーバーのコレクションには [{{< ui >}}Error{{< /ui >}}] と表示されます。

## コレクションまたはサーバーを削除{#delete-a-collection-or-server}

サーバーのページ ([{{< ui >}}Integrations{{< /ui >}}] > [{{< ui >}}TAXII{{< /ui >}}] > [{{< ui >}}Configure{{< /ui >}}] の順に進み、サーバーを選択) で、コレクションまたはサーバー全体を削除できます。

{{< ui >}}Collections{{< /ui >}} テーブルのコレクションの行の下にある - [{{< ui >}}Delete Collection{{< /ui >}}] を使用すると、ポーリングが停止し、コレクションのインジケーターが削除され、エンリッチメントが停止します。サーバーの他のコレクションには影響しません。
ページ上部の - [{{< ui >}}Delete TAXII Server{{< /ui >}}] を使用すると、サーバーのすべてのコレクションとそのインジケーターが削除され、続いてサーバーとその資格情報が削除されます。

エンリッチメントを停止しつつインジケーターを保持するには、代わりに [ポーリングを無効にします](#disable-or-enable-polling)。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.oasis-open.org/cti/taxii/v2.1/taxii-v2.1.html
[2]: /ja/security/cloud_siem/ingest_and_enrich/threat_intelligence/
[3]: /ja/security/cloud_siem/ingest_and_enrich/stix_threat_intelligence/
[5]: /ja/account_management/rbac/permissions/#integrations