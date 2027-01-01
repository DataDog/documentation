---
aliases:
- /ja/security/cloud_siem/guide/ingest-stix-threat-intelligence/
description: 独自の脅威インテリジェンスを STIX 2.1 バンドルとして Cloud SIEM に送信します。インジェストエンドポイント、認証、サポートされているインジケータータイプとパターン、Datadog
  が各インジケータータイプに対して生成する参照テーブル、およびそれらの設定や削除方法について説明します。
disable_toc: false
further_reading:
- link: /security/cloud_siem/ingest_and_enrich/threat_intelligence/
  tag: ドキュメント
  text: 独自の脅威インテリジェンスを Cloud SIEM に取り込む
- link: /security/threat_intelligence/
  tag: ドキュメント
  text: Datadog Security における脅威インテリジェンス
- link: /security/cloud_siem/triage_and_investigate/ioc_explorer/
  tag: ドキュメント
  text: IOC Explorer でインジケーターを調査する
- link: /reference_tables/
  tag: ドキュメント
  text: 参照テーブルを作成および管理する
- link: /security/cloud_siem/ingest_and_enrich/muted_indicators/
  tag: ドキュメント
  text: Cloud SIEM で無害なインジケーターをミュートする
title: STIX 脅威インテリジェンスを取り込む
---
## 概要 {#overview}

組織が脅威インテリジェンスを Threat Intelligence Platform (TIP) で管理している場合は、[STIX 2.1][1] バンドルとして Cloud SIEM に送信できます。Cloud SIEM は、取り込まれたインジケーターを使用して [ログをエンリッチ][2] し、[IOC Explorer][3] に表示します。

プラットフォームがすでに STIX を生成している場合や、スクリプトまたはスケジュールされたジョブで増分更新をプッシュしたい場合は、STIX インジェストを使用します。代わりにインジケーターを CSV ファイルとしてアップロードしたり、クラウドストレージから同期したりする場合は、[独自の脅威インテリジェンスを Cloud SIEM に取り込む][2] を参照します。

## 仕組み {#how-it-works}

STIX 2.1 バンドルを [インジェストエンドポイント](#send-indicators) に送信すると、Datadog はそれを次のように処理します。Datadog での事前の設定は不要です。

1. Datadog は、必須の `ti_vendor` ヘッダーからフィードを識別します。
2. Datadog は、フィード内のインジケータータイプごとに 1 つの [参照テーブル][4] を生成し、`threat_intel_stix_<TI_VENDOR>_<INDICATOR_TYPE>` という名前を付けます。1 つのバンドルに複数のインジケータータイプを含めることができるため、1 つのリクエストで複数のテーブルにデータを登録できます。
3. Datadog は、生成された各テーブルを登録し、Cloud SIEM のエンリッチメント用に自動的に有効にします。
4. 同じ `ti_vendor` に対するその後のリクエストでは、既存のテーブルが更新され、設定した内容は維持されます。

例えば、`ti_vendor: acme` を使用して送信されたフィードに IP アドレス、ドメイン、SHA-256 のインジケーターが含まれている場合、以下のテーブルが生成されます。

| インジケーターの種類| 生成された参照テーブル|
|---|---|
| IP アドレス| `threat_intel_stix_acme_ip_address` |
| ドメイン| `threat_intel_stix_acme_domain` |
| SHA-256 ファイルハッシュ| `threat_intel_stix_acme_sha256` |

テーブルは、最初のリクエストから数分後に利用可能になります。エンリッチメントは、テーブルが有効化された後に Cloud SIEM が受信したログに適用されるため、それ以前に受信したログには適用されません。

## 前提条件{#prerequisites}

- 組織で Cloud SIEM が有効になっていること。
- Datadog の [API キー][5] および [アプリケーションキー][6]。アプリケーションキーには、Reference Tables Write 権限が必要です。

## インジケーターの送信{#send-indicators}

`POST https://api.{{< region-param key="dd_site" >}}/api/v2/security/threat-intel/stix`

<div class="alert alert-info">エンドポイント URL はサイトによって異なります。組織に適した Datadog サイトを使用します。</div>

### ヘッダー{#headers}

| ヘッダー| 必須| 説明|
|---|---|---|
| `DD-API-KEY` | はい| お客様のDatadog APIキー。|
| `DD-APPLICATION-KEY` | はい| Reference Tables Write 権限を持つアプリケーションキー。|
| `ti_vendor` | はい| フィードを識別します。たとえば、プラットフォームの名前です。10 文字以内で、英小文字と数字のみを使用します。|
| `Content-Type` | はい| `application/json` |
| `Content-Encoding` | いいえ| 圧縮されたボディを送信するには、`gzip`に設定します。他のエンコーディングはサポートされていません。|

### リクエストボディ{#request-body}

ボディは STIX オブジェクトからなる STIX 2.1 `bundle` です。各リクエストは増分バッチであり、バンドルには異なるタイプのインジケーターを混在させることができます。

```json
{
  "type": "bundle",
  "id": "bundle--0cde353c-ea5b-4668-9f68-9c3a0e2a0a0e",
  "objects": [
    {
      "type": "indicator",
      "spec_version": "2.1",
      "id": "indicator--a932fcc6-e032-476c-826f-cb970a5a1fff",
      "pattern_type": "stix",
      "pattern": "[ipv4-addr:value = '198.51.100.1']",
      "indicator_types": ["malicious-activity"],
      "valid_from": "2026-01-01T00:00:00Z",
      "valid_until": "2026-12-31T00:00:00Z"
    }
  ]
}
```

エンドポイントには、以下の要件と制限があります。

- バンドルは STIX 2.1 である必要があります。バンドルに `2.1` 以外の `spec_version` が含まれている場合、Datadog はそのリクエストを拒否します。個々のオブジェクトに `2.1` 以外の `spec_version` が含まれている場合、Datadog はそのオブジェクトをスキップします。
- リクエストボディの最大サイズは 50 MB です。

### サポートされているインジケータータイプとパターン{#supported-indicator-types-and-patterns}

Datadog は各インジケーターの STIX `pattern` を読み取り、そのタイプと値を判別します。Cloud SIEM は、IP アドレス (IPv4 および IPv6)、ドメイン、および SHA-256 ファイルハッシュを取り込みます。

Datadog は、`=` および `IN` の比較から正確な値を抽出します。また、`OR` 式も受け入れ、各値を個別のインジケーターとしてインポートします。括弧で囲まれた式間の `AND` はサポートされていません。

```json
"pattern": "[ipv4-addr:value = '198.51.100.1'] OR [domain-name:value IN ('example.com', 'example.net')]"
```

否定、範囲、ワイルドカードマッチング、正規表現マッチング、サブネット関係、存在チェック、時間修飾子、または `FOLLOWEDBY` を使用するパターンはサポートされていません。パターンの一部でサポートされていない式が使用されている場合、Datadog はそのインジケーターオブジェクトをスキップします。

レスポンスでは、サポートされていないオブジェクトが `unsupported` として、解析不可能なパターンが `invalid` としてカウントされます。これらのカウントを確認し、フィードがどの程度取り込まれたかを確認します。

### STIX フィールドと参照テーブルの列の対応関係{#how-stix-fields-map-to-reference-table-columns}

| 参照テーブルの列| 入力元|
|---|---|
| インジケーター値| インジケーターの `pattern` から抽出された値。|
| `intention` | `indicator_types` フィールド。`malicious-activity` は `malicious` にマッピングされ、`benign` は `benign` にマッピングされます。その他の値やフィールドが存在しない場合は、`suspicious` にマッピングされます。|
| `source` | `ti_vendor` ヘッダー (`{"name": "<TI_VENDOR>"}` として保存)。|
| `category` | `custom` に設定されます。|
| `additional_data` | 専用の列がない STIX フィールド (`stix_id`、`created`、`modified`、`valid_from`、`confidence`、`labels`、`indicator_types`、`object_marking_refs`、`kill_chain_phases`、および `external_references` を含む)。|

オプションの `valid_until` フィールドでインジケーターの有効期限を設定でき、Datadog はその時刻を過ぎるとインジケーターを削除します。`valid_until` なしで送信されたインジケーターは、自動的に期限切れになりません。

### インジケーターの更新と取り消し{#update-and-revoke-indicators}

- インジケーターの詳細を更新するには、更新したフィールドを指定してインジケーターを再度送信します。Datadog は、そのインジケーター値の既存の行を上書きします。
- インジケーターを削除するには、`"revoked": true` を指定して送信します。Datadog は、参照テーブルからインジケーターを削除します。

同じバンドルを複数回送信しても、重複する行は作成されません。

### レスポンス{#response}

リクエストが成功すると、`200 OK` と Datadog がバンドルをどのように処理したかの概要が返されます。

```json
{
  "data": {
    "type": "threat-intel-stix-ingest",
    "id": "acme",
    "attributes": {
      "accepted": 3,
      "unsupported": 1,
      "invalid": 0
    }
  }
}
```

| 属性| 説明|
|---|---|
| `accepted` | Datadog が処理のために受け入れた、サポートされているインジケーターオブジェクトの数。このカウントには、新しいインジケーター、更新、および取り消しが含まれます。パターンで `IN` または `OR` を使用する場合、1 つのオブジェクトから複数のインジケーターが生成されることがあります。|
| `unsupported` | タイプ、パターン、またはオブジェクトレベルの STIX(Structured Threat Information eXpression) バージョンがサポートされていないために Datadog がスキップしたインジケーターオブジェクトの数。|
| `invalid` | Datadog がパターンを解析できなかったインジケーターオブジェクトの数。|

`200` レスポンスは、Datadog がバンドルを受け入れたことを意味します。サポートされていないインジケーターや無効なインジケーターは、リクエストを失敗させるのではなく、これらのカウントに計上されます。カウントを確認して、フィードが期待どおりに取り込まれたことを確かめます。

### リクエストの例{#example-request}

```shell
curl -X POST "https://api.{{< region-param key="dd_site" code="true" >}}/api/v2/security/threat-intel/stix" \
  --header "DD-API-KEY: <DATADOG_API_KEY>" \
  --header "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  --header "Content-Type: application/json" \
  --header "ti_vendor: acme" \
  --data '{
    "type": "bundle",
    "id": "bundle--0cde353c-ea5b-4668-9f68-9c3a0e2a0a0e",
    "objects": [
      {
        "type": "indicator",
        "spec_version": "2.1",
        "id": "indicator--a932fcc6-e032-476c-826f-cb970a5a1fff",
        "pattern_type": "stix",
        "pattern": "[ipv4-addr:value = '198.51.100.1']",
        "indicator_types": ["malicious-activity"],
        "valid_from": "2026-01-01T00:00:00Z"
      }
    ]
  }'
```

大規模なフィードをより効率的に送信するには、本文を圧縮し、`Content-Encoding: gzip` を設定します。

### レート制限{#rate-limits}

このエンドポイントは、API(アプリケーションプログラミングインターフェース) キーごとに 1 秒あたり 10 件のリクエストを受け付けます。その制限を超えるリクエストには、`429 Too Many Requests` レスポンスが返されます。

### エラーレスポンス{#error-responses}

| ステータス| 理由|
|---|---|
| `400 Bad Request` | 本文が有効な JSON(JavaScript Object Notation) ではない、バンドルに `2.1` 以外の `spec_version` が含まれている、`ti_vendor` ヘッダーが欠落しているか無効である、または `Content-Encoding` がサポートされていません。|
| `401 Unauthorized` | リクエストに有効な認証情報が含まれていません。|
| `403 Forbidden` | アプリケーションキーに Reference Tables Write 権限がありません。|
| `413 Request Entity Too Large` | リクエストボディが 50 MB を超えています。|
| `429 Too Many Requests` | リクエストが API キーのレート制限を超えました。|

## 生成された参照テーブルの設定 {#configure-the-generated-reference-tables}

[Threat Intelligence][7](脅威インテリジェンス) 設定ページで、取り込みによって生成されるテーブルを管理します。各テーブルには、Cloud SIEM がログのエンリッチメントにそのテーブルを使用するかどうかを制御するトグルがあります。そのページで、有効なフィードを確認し、フィードを一時的に無効にし、取り込み時に無効のままだったテーブルを有効にします。

エンリッチメント設定は、取り込みによる設定よりも優先されます。テーブルの作成後、その後のリクエストではインジケーターが追加・更新されますが、エンリッチメントのトグルは変更されません。無効にしたテーブルは、再度有効にするまで無効のままです。

STIX の取り込みでは、生成された参照テーブル内の行を管理します。それらの行に対する手動の変更は保持されず、その後の取り込みリクエストによって上書きされます。インジケーターを追加、更新、または削除するには、変更を STIX 取り込みエンドポイントに送信します。

取り込まれたインジケーターを確認するには、[Reference Tables][8] からテーブルを開くか、[IOC Explorer][3] でインジケーターを検索します。

### 参照テーブルの制限に達した場合 {#if-you-reach-the-reference-table-limit}

Cloud SIEM は、一度に最大 10 個の脅威インテリジェンス参照テーブルを使用してログをエンリッチします。組織がすでにその制限に達している状態で取り込みによってテーブルが生成された場合でも、Datadog はテーブルを作成してデータを入力します。そのテーブルは自動的にエンリッチメント用に有効化されることはなく、[Threat Intelligence][7] ページに無効状態で表示されます。

そのようなテーブルを有効にするには、[Threat Intelligence][7] ページで不要になったテーブルを無効にしてから、新しいテーブルを有効にします。

## フィードの取り込みの停止 {#stop-ingesting-a-feed}

リクエストによって取り込みが実行されるため、フィードを削除するには、次の順序で 2 つのステップを実行する必要があります。

1. その `ti_vendor` のバンドルの送信を停止します。
2. [Reference Tables][8] から、Datadog がフィード用に生成した参照テーブルを削除します。

その順序で手順を実行します。同じ `ti_vendor` に対するリクエストがまだ届いている間にテーブルを削除すると、次のリクエストでテーブルが再生成されます。

何も削除せずにログのエンリッチメントを停止するには、代わりに [Threat Intelligence][7] ページでテーブルを無効にします。これにより、取り込まれたインジケーターを IOC Explorer で利用可能な状態に保ち、後でエンリッチメントを再開できます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.oasis-open.org/cti/stix/v2.1/os/stix-v2.1-os.html
[2]: /ja/security/cloud_siem/ingest_and_enrich/threat_intelligence/
[3]: /ja/security/cloud_siem/triage_and_investigate/ioc_explorer/
[4]: /ja/reference_tables/
[5]: /ja/account_management/api-app-keys/#api-keys
[6]: /ja/account_management/api-app-keys/#application-keys
[7]: https://app.datadoghq.com/security/configuration/threat-intel
[8]: https://app.datadoghq.com/reference-tables