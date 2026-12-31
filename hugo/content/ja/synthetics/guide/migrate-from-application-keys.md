---
algolia:
  tags:
  - synthetics application key
  - synthetics access token
  - access_token_required
  - service access token
  - personal access token
description: アプリケーションキーを Service Access Token、Personal Access Token、または Workload Identity
  Federation に置き換え、API、Terraform、datadog-ci を使用して Synthetic テストを作成、編集、実行します。
further_reading:
- link: /account_management/service-access-tokens/
  tag: ドキュメント
  text: Service Access Tokens
- link: /account_management/personal-access-tokens/
  tag: ドキュメント
  text: Personal Access Tokens
- link: /account_management/org_settings/service_accounts/
  tag: ドキュメント
  text: サービスアカウント
- link: /account_management/workload_identity_federation/
  tag: ドキュメント
  text: Workload Identity Federation
- link: /continuous_testing/cicd_integrations/configuration
  tag: ドキュメント
  text: 継続的テストと CI/CD の構成
title: アプリケーションキーから Access Token への移行
---
## 概要 {#overview}

<div class="alert alert-warning"><strong>2027-01-18</strong>以降、Datadog は API を使用した Synthetic テストおよびテストスイートの作成、編集、実行に、アクセストークンまたは Workload Identity Federation (WIF) のみを受け付けます。これらの操作にアプリケーションキーを使用するリクエストは、次のエラーで失敗します。 <code>403 access_token_required</code> error.</div>

これは [Terraform](#terraform)、[`datadog-ci`](#datadog-ci) (`synthetics run-tests`、`synthetics deploy-tests`)、その他の API クライアントに適用されます。DatadogウェブアプリへのインタラクティブなログインおよびOAuthベースのクライアントは、この変更の影響を受けません。

アクセストークンはすべてのSynthetics API操作で機能するため、強制適用日前に移行することができます。代替手段を選択するには、[認証情報の選択](#choose-a-credential)を参照してください。

### 影響の有無{#are-you-affected}

自動化でアプリケーションキーを使用して Synthetic テストやテストスイートを作成、変更、実行している場合、この変更の影響を受けます。対象には以下が含まれます。

- Terraform（`datadog_synthetics_test`リソース）
- `datadog-ci`およびそれを基盤とするCIインテグレーション（[GitHub Action][5]や[Azure DevOps extension][6]など）
- [Datadog API clients][7]
- [Synthetics API][8]を呼び出すカスタムスクリプト

### この変更の理由{#why-this-change}

アプリケーションキーはデフォルトで有効期間が長く、認可スコープを必要としないため、攻撃者にとって魅力的な標的となります。Syntheticテストは機密性の高い認証情報を参照できるため、Datadogでは、それらを作成、変更、実行するために明示的な権限スコープを持つアクセストークンを要求しています。これにより最小権限の原則が強制され、機密情報への不正アクセスのリスクが軽減されます。

## 認証情報の選択{#choose-a-credential}

| ユースケース| 推奨される認証情報| 理由|
|---|---|---|
| GitHub ActionsやAWSなどのWIF対応プラットフォーム上のCI/CDパイプライン| [Workload Identity Federation][1]| ローテーションや漏洩の対象となる保存されたシークレットが不要|
| CI/CD パイプライン、Terraform、定期実行ジョブ| [Service Access Token][2]| 個人ユーザーではなく [サービスアカウント][9] が所有し、有効期限の設定は任意|
| 個人用スクリプトと単発の API 呼び出し| [Personal Access Token][3]| ユーザーに紐付き、24 時間から 1 年の有効期限が必要|
| 対話型のコマンドライン操作| [Datadog Pup CLI][4]| ブラウザでのサインインを通じて OAuth を使用し、無人での自動化には不向き|

Datadogでは、自動化のためにサービスアカウントの使用を推奨しています。PAT(Personal Access Token) は、所有者の役割が変わったり、所有者が組織を離れたりすると使用できなくなります。

Service Access Token と Personal Access Token は独立した認証情報であり、API キーは不要です。

## Service Access Tokenへの移行{#migrate-to-a-service-access-token}

1. [**Organization Settings**](組織設定) > [**Service Accounts**](サービスアカウント)][10] で、自動化に使用するサービスアカウントを選択します。サービスアカウントがない場合は、[サービスアカウントを作成][11]します。
2. [Service Access Tokenを作成][12]し、`synthetics_read`や`synthetics_write`など、自動化に必要なSyntheticsスコープを付与します。自動化でグローバル変数やプライベートロケーションも管理する場合は、`synthetics_global_variable_write` や `synthetics_private_location_write` などの対応するスコープを追加します。
3. `DD_APP_KEY`環境変数やCIシークレットストアなど、キーが設定されているすべての場所で、アプリケーションキーを新しいトークンに置き換えます。ツール固有の設定については、[ツールを更新する](#update-your-tools)を参照してください。
4. 新しいトークンで自動化が機能することを確認した後、そのアプリケーションキーが Datadog 組織内の他の場所で使用されていなければ、[アプリケーションキーを取り消す][13]操作を行います。APIキーがアプリケーションキーとペアになっている場合は、他のワークフローで必要とされなければ、[APIキーを取り消す][14]こともできます。

代わりに Personal Access Token を使用する場合は、[[**Personal Settings**](個人設定) > [**Access Tokens**](アクセストークン)][15] から作成し、同じ手順に従います。詳細については、[パーソナルアクセストークンの作成][16]を参照してください。

## ツールを更新する {#update-your-tools}

### Terraform {#terraform}

アクセストークンは [Datadog Terraform プロバイダー][17]: のすべてのバージョンで機能するため、`app_key` プロバイダー引数または `DD_APP_KEY` 環境変数でアプリケーションキーの代わりにトークンを設定します。

バージョン 4.11.0 以降、プロバイダーは `bearer_token` 引数または `DD_BEARER_TOKEN` 環境変数を使ったネイティブの Bearer トークン認証もサポートします: 

```hcl
provider "datadog" {
  bearer_token = var.datadog_access_token
}
```

保存された認証情報なしでTerraformを実行するには、[Workload Identity Federation][18]を参照してください。

### datadog-ci {#datadog-ci}

アクセストークンは [`datadog-ci`][19]: のすべてのバージョンで機能するため、アプリケーションキー (`DD_APP_KEY` または `DATADOG_APP_KEY`) の代わりにトークンを設定します。

バージョン5.29.0以降では、`DD_ACCESS_TOKEN`環境変数または`--accessToken`フラグを使用してトークンを設定することもできます。このオプションでは、`datadog-ci` に API キーもアプリケーションキーも必要ありません: 

```shell
export DD_ACCESS_TOKEN="<ACCESS_TOKEN>"
datadog-ci synthetics run-tests --public-id abc-def-ghi
```

[GitHub Action][5]や[Azure DevOps拡張機能][6]など、`datadog-ci`をラップするCI統合の場合は、アプリケーションキーの代わりにアクセストークンを設定してください。

### APIおよびAPIクライアント {#api-and-api-clients}

`Authorization`ヘッダーでBearerトークンとしてアクセストークンを渡します。この方法では API キーは必要ありません: 

```shell
curl -X POST "https://api.{{< region-param key="dd_site" >}}/api/v1/synthetics/tests/trigger/ci" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"tests": [{"public_id": "abc-def-ghi"}]}'
```

スクリプトまたはAPIクライアントがすでに`DD-APPLICATION-KEY`ヘッダーを送信している場合は、代わりにそのヘッダーでアクセストークンを渡すことができます。有効なアクセストークンが`DD-APPLICATION-KEY`ヘッダーにある場合、Datadogはそのトークンのみで認証を行い、`DD-API-KEY`ヘッダーは評価しません。

## トラブルシューティング {#troubleshooting}

`403 access_token_required`
: アプリケーションキーで認証されたリクエストです。[Service Access Token への移行](#migrate-to-a-service-access-token)で説明したとおり、アプリケーションキーをアクセストークンに置き換えます。

`403 Forbidden`アクセストークンで
: トークンに操作に必要なスコープがありません。トークンを編集し、不足している Synthetics スコープを追加します。既存のトークンを新しく作成し直すことなく、そのスコープを更新できます。

この移行に関するサポートが必要な場合は、[Datadogサポート][20]までお問い合わせください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/workload_identity_federation/
[2]: /ja/account_management/service-access-tokens/
[3]: /ja/account_management/personal-access-tokens/
[4]: https://github.com/DataDog/pup
[5]: /ja/continuous_testing/cicd_integrations/github_actions
[6]: /ja/continuous_testing/cicd_integrations/azure_devops_extension
[7]: /ja/extend/community/libraries/#api-and-dogstatsd-client-libraries
[8]: /ja/api/latest/synthetics/
[9]: /ja/account_management/org_settings/service_accounts/
[10]: https://app.datadoghq.com/organization-settings/service-accounts
[11]: /ja/account_management/org_settings/service_accounts/#create-service-account
[12]: /ja/account_management/service-access-tokens/#create-a-service-access-token
[13]: /ja/account_management/api-app-keys/#remove-application-keys
[14]: /ja/account_management/api-app-keys/#revoke-api-keys-or-remove-client-tokens
[15]: https://app.datadoghq.com/personal-settings/access-tokens
[16]: /ja/account_management/personal-access-tokens/#create-a-personal-access-token
[17]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs
[18]: /ja/account_management/workload_identity_federation/#run-the-datadog-terraform-provider-from-github-actions
[19]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-synthetics
[20]: /ja/help/