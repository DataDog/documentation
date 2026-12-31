---
aliases:
- /ja/security/cloud_siem/threat_intelligence
disable_toc: false
further_reading:
- link: security/cloud_siem/detection_rules
  tag: ドキュメント
  text: カスタム検出ルールの作成
- link: /security/cloud_siem/triage_and_investigate/ioc_explorer/
  tag: ドキュメント
  text: IOC Explorer
- link: /security/cloud_siem/ingest_and_enrich/stix_threat_intelligence/
  tag: ドキュメント
  text: STIX 脅威インテリジェンスの取り込み
- link: /security/cloud_siem/ingest_and_enrich/taxii_threat_intelligence/
  tag: ドキュメント
  text: TAXII 脅威インテリジェンスの取り込み
- link: https://www.datadoghq.com/blog/recorded-future-content-pack/
  tag: ブログ
  text: Recorded Future の脅威インテリジェンスを Datadog Cloud SIEM と統合
- link: /security/cloud_siem/ingest_and_enrich/muted_indicators/
  tag: ドキュメント
  text: Cloud SIEM での良性インジケーターのミュート
site_support_id: byoti
title: 独自の脅威インテリジェンスの取り込み
---
## 概要 {#overview}

Datadog は、Cloud SIEM のログ向けに組み込みの [脅威インテリジェンス][1] を提供しています。この記事では、独自のカスタム脅威インテリジェンスフィードでログをエンリッチすることにより、その機能を拡張する方法を説明します。

Cloud SIEM は、Datadog の参照テーブルに保存された脅威インテリジェンスの侵害指標 (IOC) を使用したログのエンリッチメントと検索をサポートしています。[参照テーブル][7] を使用すると、メタデータと Datadog 内の既存情報を組み合わせることができます。

<div class="alert alert-info">CSV をアップロードする代わりに、STIX 2.1 バンドルとしてプログラムから指標を送信することもできます。<a href="/security/cloud_siem/ingest_and_enrich/stix_threat_intelligence/">STIX 脅威インテリジェンスの取り込み</a>を参照します。代わりに Datadog に TAXII 2.1 サーバーをポーリングさせるには、<a href="/security/cloud_siem/ingest_and_enrich/taxii_threat_intelligence/">TAXII 脅威インテリジェンスの取り込み</a>を参照します。</div>

### 独自の脅威インテリジェンスの仕組み {#how-bring-your-own-threat-intelligence-works}

Cloud SIEM がログを処理する際、そのログの IP、ドメイン、ハッシュ、AWS アカウント ID、コンテナ、SSH、ユーザーエージェントの属性が、Cloud SIEM に対して有効にした参照テーブルと照合されます。プロセスは以下のとおりです: 

1. 各ログについて、Datadog は関連する属性を抽出します: 
    - **IP アドレス**: ログ内の任意の場所に含まれる IPv4 および IPv6 アドレス。
    - **ドメインおよびホスト名**: 以下の属性の値 (存在する場合): 
      - `dns.question.name`
      - `dns.answer.name`
      - `http.url`
      - `http.url_details.domain`
      - `http.url_details.host`
      - `hostname`
    - **ファイルハッシュ**: ファイルおよびプロセス関連のログ属性に含まれる SHA1、SHA256、および ssdeep のハッシュ。
    - **AWS アカウント ID**: AWS 関連のログ属性の値 (例: `userIdentity.accountId`)。
    - **コンテナイメージ名**: コンテナランタイムログの値。
    - **コンテナレジストリアカウント名**: コンテナレジストリログの値。
    - **SSH 公開鍵**: SSH 認証ログの値。
    - **ユーザーエージェント**: HTTP リクエストヘッダー属性の値。
2. 抽出された値を参照テーブルと照合します。
    - 抽出された値を、対応する参照テーブルの主キーと比較します。各インジケータータイプには、特定の主キーを持つ専用の参照テーブルがあります (例: IP の場合は `ip_address`、SHA256 ハッシュの場合は `sha256`)。
3. 一致したものをエンリッチします。
    - 一致が見つかった場合、Datadog はテーブルの脅威インテリジェンスメタデータを使用してログをエンリッチします (例: `category`、`source`、`first_seen`、`last_seen`、`confidence`)。エンリッチされたフィールドは、検索、分析、および検出ルールで使用できるようになります。

**注**: 
- Cloud SIEM はログをリアルタイムで評価し、[Datadog がキュレーションした脅威インテリジェンス][10] とユーザー独自の参照テーブルの両方を使用します。
- 参照テーブルは、カスタム IOC を保存し、ログや検出結果と結合するための仕組みです。

Cloud SIEM でインジケーターをミュートしても、独自の脅威インテリジェンスによる評価は変わりません。Datadog の組み込みフィードのインジケーターを組織にとって無害なものとしてマークするには、[Muted Indicators][12] を参照します。

### 侵害指標を参照テーブルに保存 {#store-indicators-of-compromise-in-reference-tables}

脅威インテリジェンスは CSV 形式でサポートされています。これには、インジケータータイプ (IP アドレス、ドメイン、SHA256 ハッシュ、AWS アカウント ID、コンテナイメージ名など) ごとにテーブルが必要であり、以下の列も必要です: 

#### IP アドレスの CSV 構造 {#csv-structure-for-ip-addresses}

| フィールド           | データ | 説明                                                                              | 必須 | 例                                                                   |
|-----------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| ip_address      | text | IPv4 ドット表記形式の参照テーブルの主キー。                | true     | 192.0.2.1                                                                 |
| additional_data | json | ログをエンリッチするための追加データ。                                                     | false    | `{"ref":"hxxp://example.org"}`                                            |
| category        | text | 脅威インテリジェンスの [カテゴリ][8]。これは、一部の標準検出ルールで使用されます。    | true     | Malware                                                                   |
| intention       | text | 脅威インテリジェンスの [意図][9]。これは、一部の標準検出ルールで使用されます。      | true     | malicious                                                                 |
| source          | text | ソース名とそのサイトへのリンク (例: チーム名とチームの Wiki へのリンク)。| true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">CSV 内の JSON は二重引用符で囲む必要があります。以下は CSV の例です: 

```
ip_address,additional_data,category,intention,source
192.0.2.1,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
192.0.2.2,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
192.0.2.3,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

#### ドメインの CSV 構造 {#csv-structure-for-domains}

| フィールド           | データ | 説明                                                                              | 必須 | 例                                                                   |
|-----------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| domain          | text | 参照テーブルの主キー。                                                | true     | mal-domain.com                                                            |
| additional_data | json | ログをエンリッチするための追加データ。                                                     | false    | `{"ref":"hxxp://example.org"}`                                            |
| category        | text | 脅威インテリジェンスの[カテゴリ][8]。これは、一部の標準検出ルールで使用されます。    | true     | Phishing                                                                  |
| intention       | text | 脅威インテリジェンスの[意図][9]。これは、一部の標準検出ルールで使用されます。      | true     | malicious                                                                 |
| source          | text | ソース名とそのサイトへのリンク (例: チーム名とチームの Wiki へのリンク)。| true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

#### ファイルハッシュの CSV 構造 {#csv-structure-for-file-hashes}

ファイルハッシュのインジケーターには、SHA1、SHA256、ssdeep の各ハッシュタイプごとに個別の参照テーブルが必要です。主キーの列名は、ハッシュタイプによって異なります。

| フィールド                    | データ | 説明                                                                              | 必須 | 例                                                                   |
|--------------------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `sha1`/`sha256`/`ssdeep` | text | 参照テーブルの主キー。                                                | true     | `5f7afeeee13aaee6874a59a510b75767156f75d14db0cd4e1725ee619730ccc8`        |
| `additional_data`        | json | ログをエンリッチするための追加データ。                                                     | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`               | text | 脅威インテリジェンスの [カテゴリ][8]。これは、一部の標準検出ルールで使用されます。    | true     | `malware`                                                                 |
| `intention`              | text | 脅威インテリジェンスの [意図][9]。これは、一部の標準検出ルールで使用されます。      | true     | `malicious`                                                               |
| `source`                 | json | チームやそのチームのウィキなど、ソースの名前とそのサイトへのリンクです。| true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">CSV内のJSONには二重引用符が必要です。以下は、各ハッシュタイプのCSV例です。
{{< tabs >}}
{{% tab "SHA256" %}}

```
sha256,additional_data,category,intention,source
5f7afeeee13aaee6874a59a510b75767156f75d14db0cd4e1725ee619730ccc8,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
{{% /tab %}}
{{% tab "SHA1" %}}

```
sha1,additional_data,category,intention,source
a1b2c3d4e5f6789012345678901234567890abcd,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
5e884898da28047151d0e56f8dc6292773603d0d,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
{{% /tab %}}
{{% tab "ssdeep" %}}

```
ssdeep,additional_data,category,intention,source
3:AXGBicFlgVNhBGcL6wCrFQEv:AXGHsNhxLsr2C,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
96:C7Q4LPmPWJwF7qLQd6C8vjF8ULQd6vhLQd6C8vjF:C7Q4LSjKdD8eKdhD8e,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
192:4gHHP2ZJwF0gHHrFqxXgHH8RZJwF:4gHtZy0gHMsxQH,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
{{% /tab %}}
{{< /tabs >}}
</div>

#### AWSアカウントIDのCSV構造 {#csv-structure-for-aws-account-ids}

AWSアカウントIDフィードは、侵害されたAWSアカウントや疑わしいAWSアカウントを追跡するのに役立ちます。

| フィールド             | データ | 説明                                                                              | 必須 | 例                                                                   |
|-------------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `aws_account_id`  | テキスト | AWSアカウントID形式（12桁の数字）の参照テーブルの主キーです。     | true     | `123456789012`                                                            |
| `additional_data` | json | ログを充実させるための追加データです。                                                     | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`        | テキスト | 脅威インテリジェンスの[カテゴリ][8]です。これは、一部の標準検出ルールで使用されます。    | true     | `scanner`                                                                 |
| `intention`       | テキスト | 脅威インテリジェンスの[意図][9]です。これは、一部の標準検出ルールで使用されます。      | true     | `suspicious`                                                              |
| `source`          | json | チームやそのチームのウィキなど、ソースの名前とそのサイトへのリンクです。| true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">CSV内のJSONには二重引用符が必要です。以下はCSVの例です。

```
aws_account_id,additional_data,category,intention,source
123456789012,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
987654321098,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
555666777888,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

#### コンテナイメージ名のCSV構造 {#csv-structure-for-container-image-names}

コンテナイメージのフィードは、既知の悪意のあるコンテナイメージを追跡するのに役立ちます。

| フィールド                  | データ | 説明                                                                              | 必須 | 例                                                                   |
|------------------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `container_image_name` | テキスト | 参照テーブルの主キー。レジストリ、リポジトリ、タグを含めることができます。     | true     | `malicious-registry.com/suspicious/image:latest`                          |
| `additional_data`      | json | ログを充実させるための追加データ。                                                     | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`             | テキスト | 脅威インテリジェンスの[カテゴリ][8]。これは、一部の標準検出ルールで使用されます。    | true     | `malware`                                                                 |
| `intention`            | テキスト | 脅威インテリジェンスの[意図][9]。これは、一部の標準検出ルールで使用されます。      | true     | `malicious`                                                               |
| `source`               | json | チームやそのチームのウィキなど、ソースの名前とそのサイトへのリンクです。| true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">CSV内のJSONには二重引用符が必要です。以下はCSVの例です。

```
container_image_name,additional_data,category,intention,source
malicious-registry.com/suspicious/image:latest,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
bad-repo.io/malware/cryptominer:v2,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
suspicious-hub.com/backdoor/payload:1.0,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

#### コンテナレジストリアカウント名のCSV構造 {#csv-structure-for-container-registry-account-names}

コンテナレジストリアカウント名のフィードは、侵害された、または悪意のあるコンテナレジストリアカウントを特定するのに役立ちます。

| フィールド                             | データ | 説明                                                                                        | 必須 | 例                                                                   |
|-----------------------------------|------|----------------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `container_registry_account_name` | テキスト | 参照テーブルの主キー。コンテナレジストリ内のアカウント名または組織名。| true     | `suspicious-publisher`                                                    |
| `additional_data`                 | json | ログを充実させるための追加データ。                                                               | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`                        | テキスト | 脅威インテリジェンスの[カテゴリ][8]。これは、一部の標準検出ルールで使用されます。              | true     | `malware`                                                                 |
| `intention`                       | テキスト | 脅威インテリジェンスの[意図][9]。これは、一部の標準検出ルールで使用されます。                | true     | `malicious`                                                               |
| `source`                          | json | チームやそのチームのウィキなど、ソースの名前とそのサイトへのリンクです。          | true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">CSV内のJSONには二重引用符が必要です。以下はCSVの例です。

```
container_registry_account_name,additional_data,category,intention,source
suspicious-publisher,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
compromised-org,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
malicious-vendor,"{""ref"":""hxxp://example.org""}",malware,malicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

#### SSH公開鍵のCSV構造 {#csv-structure-for-ssh-public-keys}

SSH公開鍵のフィードは、不正または侵害されたSSH鍵を追跡するのに役立ちます。

| フィールド             | データ | 説明                                                                                                        | 必須 | 例                                                                   |
|-------------------|------|--------------------------------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `ssh_public_key`  | テキスト | 参照テーブルの主キー。標準形式(通常は ssh-rsa、ssh-ed25519 など)の SSH 公開鍵。| true     | `ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQC...`                              |
| `additional_data` | json | ログを充実させるための追加データ。                                                                               | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`        | テキスト | 脅威インテリジェンスの[カテゴリ][8]。これは、一部の標準検出ルールで使用されます。                              | true     | `scanner`                                                                 |
| `intention`       | テキスト | 脅威インテリジェンスの[意図][9]。これは、一部の標準検出ルールで使用されます。                                | true     | `suspicious`                                                              |
| `source`          | json | チームやそのチームのウィキなど、ソースの名前とそのサイトへのリンクです。                          | true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">CSV内のJSONには二重引用符が必要です。複数行の鍵は、CSV に追加する前に改行を削除します。以下はCSVの例です。

```
ssh_public_key,additional_data,category,intention,source
ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQC3F6tyPEFEzV0LX3X8BsXdMsQ,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAACAQDGZfNyAXqPdvZ0qqIWFVxH5z2k,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

#### ユーザーエージェントのCSV構造 {#csv-structure-for-user-agents}

ユーザーエージェントのフィードは、悪意のあるボットやスキャナーを特定するのに役立ちます。

| フィールド             | データ | 説明                                                                              | 必須 | 例                                                                   |
|-------------------|------|------------------------------------------------------------------------------------------|----------|---------------------------------------------------------------------------|
| `user_agent`      | テキスト | 参照テーブルの主キー。HTTP User-Agent文字列。                        | true     | `Mozilla/5.0 (compatible; MaliciousBot/1.0)`                              |
| `additional_data` | json | ログを充実させるための追加データ。                                                     | false    | `{"ref":"hxxp://example.org"}`                                            |
| `category`        | テキスト | 脅威インテリジェンスの[カテゴリ][8]。これは、一部の標準検出ルールで使用されます。    | true     | `scanner`                                                                 |
| `intention`       | テキスト | 脅威インテリジェンスの[意図][9]。これは、一部の標準検出ルールで使用されます。      | true     | `suspicious`                                                              |
| `source`          | json | チームやそのチームのウィキなど、ソースの名前とそのサイトへのリンクです。| true     | `{"name":"internal_security_team", "url":"https://teamwiki.example.org"}` |

<div class="alert alert-info">CSV内のJSONには二重引用符が必要です。以下はCSVの例です。

```
user_agent,additional_data,category,intention,source
Mozilla/5.0 (compatible; MaliciousBot/1.0),"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
BadCrawler/2.0,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
SuspiciousScanner/3.5,"{""ref"":""hxxp://example.org""}",scanner,suspicious,"{""name"":""internal_security_team"", ""url"":""https://teamwiki.example.org""}"
```
</div>

### 独自の脅威インテリジェンスのアップロードと有効化 {#upload-and-enable-your-own-threat-intelligence}

Datadogでは、手動アップロード、またはAmazon S3、Azureストレージ、Google Cloudストレージからの定期的なデータ取得によって、参照テーブルを作成できます。

**注記**: 
- テーブル作成後、Logs のエンリッチメントが開始されるまで 10〜30 分かかる場合があります。
- プライマリキーが重複している場合はスキップされ、そのキーに関するエラーメッセージが表示されます。

新しい[参照テーブル][2]ページでは、

1. テーブルに名前を付けます。テーブル名は、[Threat Intelligence](脅威インテリジェンス) 設定で参照されます。
1. ローカルのCSVをアップロードするか、クラウドストレージバケットからCSVをインポートします。ファイルは正規化および検証されます。
1. テーブルスキーマをプレビューし、適切な IOC 列を [Primary Key](プライマリキー) として選択します(例: IP インジケーターには `ip_address`、SHA256 ハッシュインジケーターには `sha256`)。
1. テーブルを保存します。
1. [Threat Intel][3] で新しいテーブルを見つけ、トグルをオンにして有効にします。

#### クラウドストレージの使用 {#using-cloud-storage}

クラウドストレージから参照テーブルが作成されると、定期的に更新されます。テーブル全体が置き換えられます。データはマージされません。

次の項目については、関連する参照テーブルのドキュメントを参照してください。

- [Amazon S3][4]
- [Azure storage][5]
- [Google Cloud storage][6]

#### クラウドインポートのトラブルシューティング {#troubleshooting-cloud-imports}

参照テーブルが更新されない場合は、参照テーブルの設定メニューを開き、{{< ui >}}View Change Events{{< /ui >}} を選択します。

{{< ui >}}View Change Events{{< /ui >}}{{< ui >}}Event Management{{< /ui >}} でインジェストの潜在的なエラーイベントを表示するページを開きます。{{< ui >}}Event Management{{< /ui >}} では、参照テーブル名を使用してフィルタリングすることもできます。

Datadog Event Management では、クラウドからデータが取得されたように見える場合がありますが、その変更が Threat Intelligence に反映されるまで、さらに数分かかることがあります。その他の覚えておくと役立つクラウドインポートの詳細

- ソースがアップロードまたは更新された際、更新されたエンリッチメントが利用可能になるまでに予想される遅延は 10〜30 分です。
- 更新が適用されたことを確認する方法: 変更は参照テーブルまたはログで確認できます。参照テーブル詳細ページの設定から {{< ui >}}View Change Events{{< /ui >}} リンクを選択して、関連イベントを表示します。
- 更新により、テーブル全体が新しいデータに置き換わります。
プライマリキーが重複している場合、重複するキーを持つ行は書き込まれず、参照テーブル詳細ページにエラーが表示されます。

## Datadog で脅威インテリジェンスデータを表示する {#view-threat-intelligence-data-in-datadog}

参照テーブルで Cloud SIEM の脅威インテリジェンスデータを有効にするには: 
1. [Threat Intelligence][3] に移動します。
1. Cloud SIEM の脅威インテリジェンスデータを表示するテーブルについて、{{< ui >}}Enabled{{< /ui >}} 列のドロップダウンメニューをクリックし、{{< ui >}}Cloud SIEM{{< /ui >}} を選択します。

参照テーブルを Cloud SIEM に適用すると、すべての受信ログが、IP (インターネットプロトコル) アドレスやドメインなどの特定の侵害指標 (IoC) キーを使用してテーブルと照合されます。一致が見つかった場合、ログはテーブルの関連する脅威インテリジェンス (TI) 属性でエンリッチされ、検出、調査、対応が強化されます。脅威インテリジェンス参照テーブルは、複数のセキュリティ製品間で共有できます。

[IOC Explorer][11] で脅威インテリジェンスデータを表示できます。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/threat_intelligence/#threat-intelligence-sources
[2]: https://app.datadoghq.com/reference-tables/create
[3]: https://app.datadoghq.com/security/configuration/threat-intel
[4]: /ja/reference_tables/?tab=amazons3#create-a-reference-table
[5]: /ja/reference_tables/?tab=azurestorage#create-a-reference-table
[6]: /ja/reference_tables/?tab=googlecloudstorage#create-a-reference-table
[7]: /ja/reference_tables/
[8]: /ja/security/threat_intelligence/#threat-intelligence-categories
[9]: /ja/security/threat_intelligence/#threat-intelligence-intents
[10]: /ja/security/threat_intelligence#threat-intelligence-sources
[11]: /ja/security/cloud_siem/triage_and_investigate/ioc_explorer/
[12]: /ja/security/cloud_siem/ingest_and_enrich/muted_indicators/