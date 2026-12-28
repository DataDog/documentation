---
description: 環境の機能フラグ割り当てをダウンロードできるサブジェクトを制御します。
further_reading:
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイドSDK
- link: /feature_flags/concepts/evaluation_context/
  tag: ドキュメント
  text: 評価コンテキスト
- link: /feature_flags/concepts/environments/
  tag: ドキュメント
  text: 環境
title: サブジェクト認可
---
## 概要 {#overview}

サブジェクト認可は、どのユーザーまたはアカウントが環境の機能フラグ割り当てをダウンロードできるかを制御します。これを使用して、割り当てリクエストをアプリケーションが認証したサブジェクトからのものに制限します。

この設定は、フラグ割り当てへのアクセスを制御します。アプリケーションのAPIやデータへのアクセス確認は、引き続きバックエンド側で行う必要があります。

<div class="alert alert-info">サブジェクト認可はリクエストに応じて利用可能です。アクセスをリクエストするには、Datadog担当者にお問い合わせください。</div>

## 仕組み {#how-it-works}

バックエンドは、認証されたサブジェクトと環境に対して署名付き JSON Web Token (JWT) を発行します。SDK は、このトークンを割り当てリクエストに含めます。Datadog はトークンを検証し、新しいフラグ割り当てを SDK に返す前に、そのサブジェクトと環境がリクエストと一致することを確認します。

SDK は、既存の Datadog クライアントトークンと併せて JWT を送信します。クライアントトークンは Datadog 組織を識別し、JWT はリクエストされたサブジェクトと環境に対する割り当てのダウンロードを認可します。

## 要件 {#requirements}

- Workload Identity Federation (WIF) におけるサブジェクト認可およびカスタム OIDC (OpenID Connect) プロバイダーへのアクセス。
- WIF にカスタム OIDC プロバイダーを登録するための **Workload Identity Federation Write** 権限、および環境を設定するための **Feature Flag Environment Write** 権限。[権限とアクセス制御][7] を参照します。
- 署名付き JWT を発行し、その公開署名鍵を JWKS (JSON Web Key Set) エンドポイントで公開するバックエンド。

### サポートされているクライアント {#supported-clients}

| SDK | 最小バージョン |
|-----|-----------------|
| [Android][12] (`dd-sdk-android-flags`) | `3.17.0` |
| [Browser][4] (`@datadog/openfeature-browser`) | `2.4.0` |
| [iOS][11] (`DatadogFlags`) | `3.23.0` |

インストール手順については、[クライアント SDK][1] を参照します。

## サブジェクト認可の設定 {#set-up-subject-authorization}

以下の順序でサブジェクト認可を設定します。

1. [署名鍵を準備し、JWKS を公開します](#prepare-signing-keys-and-publish-a-jwks)。互換性のある署名鍵を生成または選択し、HTTPS エンドポイントで公開鍵を公開します。
2. [OIDC プロバイダーを登録します](#register-an-oidc-provider)。Datadog に発行者と JWKS URL を登録し、鍵が反映されるまでしばらく待ちます。
3. [サブジェクトトークンを発行します](#issue-subject-tokens)。認証されたサブジェクトおよび対象の環境向けに JWT を発行するようにバックエンドを更新します。
4. [クライアントを設定します](#configure-the-client)。JWT を取得し、SDK の評価コンテキストを通じて提供するようにアプリケーションを更新します。
5. [API 経由の認可を有効にします](#enable-authorization-through-the-api)。プロバイダーを環境に関連付け、同じ更新で認可を有効にします。
6. [認可を確認します](#verify-authorization)。有効なリクエストが成功し、トークンがないリクエストやトークンが無効なリクエストが拒否されることを確認します。

### 署名鍵を準備し、JWKS を公開 {#prepare-signing-keys-and-publish-a-jwks}

署名鍵ペアを生成するか、以下の要件を満たす既存のペアを選択します。秘密鍵はバックエンドに保持してください。

互換性のある署名鍵を 3 つ以下にして、JSON Web Key Set (JWKS) エンドポイントで公開署名鍵を公開します。各署名鍵には、指数 65537 の RSA-2048 と、1～128 バイトの一意の `kid` を使用する必要があります。存在する場合、`use` は `sig` である必要があり、`key_ops` は `["verify"]` である必要があります。

すべての署名鍵で `alg` を `PS256` または `RS256` に設定します。プロバイダーの JWKS 内のすべての互換性のある署名鍵は、同じアルゴリズムを宣言する必要があります。`PS256` と `RS256` の両方の署名鍵を含む JWKS は拒否されます。RSA 以外の鍵、および `alg` が欠落しているかサポートされていない鍵は使用されません。

JWKS URL は、パブリック DNS ホスト名とポート 443 での HTTPS を使用する必要があり、URL 資格情報、クエリ文字列、またはフラグメントを含めてはなりません。エンドポイントは、リダイレクトなしで鍵を直接返す必要があります。

### OIDC プロバイダーの登録 {#register-an-oidc-provider}

Feature Flags 環境と同じ Datadog 組織およびサイトに、専用のカスタム OIDC プロバイダーを登録します。プロバイダー名と発行者URLは、組織内で一意である必要があります。

UI でプロバイダーを登録するには: 

1. [**Organization Settings > Workload Identity Federation**][2] に移動し、[**OIDC Providers**](OIDC プロバイダー) タブをクリックします。
2. {{< ui >}}Add Provider{{< /ui >}}をクリックし、以下の設定を入力します。

   - **Name:**`Feature Flags Subject Authorization - Staging`のような、プロバイダーのわかりやすい名前。
   - **Issuer URL:**`https://auth.example.com`のように、バックエンドがJWTの`iss`クレームに含める正確な発行者識別子。
   - **Key discovery:** [**Direct JWKS URL**](直接の JWKS URL) (`direct_jwks`) を選択します。
   - **JWKS URL:**`https://auth.example.com/.well-known/jwks.json`のような、公開署名鍵を提供するHTTPSエンドポイント。
   - **Org routing:** [**Org UUID in the token audience**](トークンのオーディエンスに組織 UUID を含める) を選択します。
   - **Audiences:**単一の値`datadog/<ORG_UUID>`。**Organization Settings > Workload Identity Federation**で組織のUUIDを確認します。
   - **Identity claim:** デフォルトの `sub` クレームを使用します。カスタムIDクレームのマッピングはサポートされていません。
   - **Required claims:**クレームマッチャーを1つだけ追加します。
     - **Claim name:**`feature_flags`
     - **Match:****Exact**
     - **Value:**`true`

3. {{< ui >}}Create Provider{{< /ui >}}をクリックします。

API を通じてプロバイダーを登録するには、同じ設定で [カスタム OIDC プロバイダー作成 API][9] を使用します。

発行者 URL は、パブリック DNS ホスト名とポート 443 での HTTPS を使用する必要があり、URL 認証情報、クエリ文字列、フラグメントを含めてはなりません。

組織専用の発行者を使用します。組織を識別するために追加のクレームを必要とする共有発行者はサポートされていません。

プロバイダーを作成した後、そのUUIDを取得して保存します。

- **UI で作成した場合:** [プロバイダー一覧 API][10] を使用して、発行者 URL と一致するプロバイダーを見つけ、その `id` をコピーします。このリクエストには **Workload Identity Federation Read** 権限が必要です。
- **API 経由で作成した場合:** [プロバイダー作成レスポンス][9] から `data.id` をコピーします。

このフローはプロバイダー登録を直接使用するため、WIF アイデンティティマッピング、取り込みマッピング、またはトークン交換は必要ありません。

プロバイダーを登録した後、サブジェクト認可を有効にする前に、署名鍵が反映されるまで少なくとも 15 分待ちます。

プロバイダー設定は編集できません。認可が有効な環境で使用されているプロバイダーを削除すると、割り当てリクエストが `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE` を返す可能性があります。プロバイダーの置き換え

1. 影響を受ける環境で認可を無効にします。
2. プロバイダーを削除します。
3. 代替プロバイダーを登録し、キーが反映されるまで少なくとも 15 分間待ちます。
4. バックエンドのトークン発行を更新し、実行中のアプリケーションでサブジェクトトークンを更新します。
5. 新しいプロバイダー UUID(汎用一意識別子) で認可を有効にします。

### サブジェクトトークンを発行します {#issue-subject-tokens}

[List environments API][3] を使用して、Feature Flags 環境の UUID を取得します。この UUID をトークンの `environment_id` クレームで使用します。

サブジェクトを認証した後、`PS256` または `RS256` の署名を使用してバックエンドから JWT(JSON Web Token) を発行します。JWT ヘッダーは、以下のフィールドのみを受け付けます。

- `alg`: `PS256` または `RS256` に設定し、プロバイダーの署名キーによって宣言された `alg` 値と一致させます。
- `kid`: 署名キーの識別子。1～128 バイトです。
- `typ`: オプションです。含める場合は、`JWT` に設定します。

追加のヘッダーフィールドは拒否されます。

エンコードされた完全なトークンは、8,192 バイト以下である必要があります。

例えば、デコードされた JWT ペイロードには以下が含まれます。

```json
{
  "iss": "https://auth.example.com",
  "aud": "datadog/<ORG_UUID>",
  "sub": "user-123",
  "environment_id": "<ENVIRONMENT_ID>",
  "feature_flags": true,
  "iat": 1800000000,
  "exp": 1800003600
}
```

例の値を次のように置き換えます。

- `iss` は、登録済みの発行者 URL と完全に一致する必要があります。
- `aud`プロバイダーのオーディエンスと一致する必要があります。
- `sub`SDK(ソフトウェア開発キット) の `targetingKey` と完全に一致する必要があり、空であってはなりません。
- `environment_id`List environments API から返される小文字のハイフン区切り形式の環境 UUID である必要があり、環境名や SDK の環境設定であってはなりません。
- `feature_flags`ブール値 `true` である必要があります。
- `iat`および `exp` は、必須の秒単位の整数 UNIX タイムスタンプです。`iat` を発行時刻に、`exp` をそれより後の有効期限に設定します。存在する場合、`nbf` は `exp` より前の整数である必要があります。トークンは期限切れであってはならず、`iat` および `nbf` は未来の日時であってはなりません。Datadog では、これらのチェックに対して 30 秒の時刻のずれを許容します。

署名済みトークンを、既存のセッションまたはブートストラップフローを通じて認証済みアプリケーションに返します。署名用の秘密キーはバックエンドに保持します。JWT は署名されるものであり、暗号化されるものではありません。機密情報や不要な個人データは省略してください。

### クライアントの設定 {#configure-the-client}

アプリケーションを更新してバックエンドからサブジェクトトークンを取得し、それを予約済みの `dd_assignment_token` 評価コンテキスト属性に含めます。期限が切れる前に、完全なコンテキスト更新を通じて置き換えます。SDK のセットアップ、トークンの更新、サブジェクトの変更については、[サポートされているクライアント](#supported-clients)にリンクされているガイドを参照してください。

### API を通じた認可の有効化 {#enable-authorization-through-the-api}

環境で認可を有効にする前に、トークン対応アプリケーションをデプロイします。認可が有効になると、有効なトークンがないリクエストは、トークンを提供しない古いアプリケーションからのリクエストも含めて拒否されます。

[環境更新 API][5] を使用して、登録済みの OIDC(OpenID Connect) プロバイダーを環境に 1 つ関連付け、同じ更新でサブジェクト認可を有効にします。以下の属性を設定します。

- `subject_authorization_state`: `enabled` または `disabled`。環境のデフォルトは `disabled` です。
- `subject_authorization_oidc_provider_id`: 登録済みのカスタム OIDC プロバイダーの UUID。[プロバイダー作成レスポンス][9] または [プロバイダー一覧 API][10] から取得します。認可が有効な場合に必須です。

1. [環境取得 API][6] を使用して、環境 UUID で現在の環境設定を取得します。

2. [環境更新 API][5] を使用して、同じ環境を更新します。現在の `name`、`queries`、`is_production`、および `require_feature_flag_approval` の値をリクエストボディにコピーし、`<OIDC_PROVIDER_ID>` をプロバイダー UUID に置き換えます。この例では、`Production` という名前の本番環境で認可を有効にします。

   ```json
   {
     "data": {
       "type": "environments",
       "attributes": {
         "name": "Production",
         "queries": ["production"],
         "is_production": true,
         "require_feature_flag_approval": false,
         "subject_authorization_state": "enabled",
         "subject_authorization_oidc_provider_id": "<OIDC_PROVIDER_ID>"
       }
     }
   }
   ```

   更新には `name` と `queries` が必要です。現在の `is_production` と `require_feature_flag_approval` の値を含めて保持します。いずれかを省略すると `false` にリセットされます。

Datadog サイトごとに、プロバイダーと環境ポリシーを個別に設定します。そのサイトの組織および環境の UUID を、トークンの `aud` クレームと `environment_id` クレームに使用します。

認可を無効にするには、`subject_authorization_state` を `disabled` に設定して、読み取りおよび更新プロセスを繰り返します。無効にしても、プロバイダーの関連付けは保持されます。関連付けも解除するには、その更新で `subject_authorization_oidc_provider_id` を `null` に設定します。

### 認可の検証 {#verify-authorization}

認可を有効にした後、設定済みの SDK を使用して新しい割り当てリクエストを送信し、各ケースのレスポンスを確認します。

| 提供されたトークン | 期待される割り当てレスポンス |
|----------------|------------------------------|
| 要求されたサブジェクトと環境に対して有効なトークン | 割り当てリクエストが成功します。|
| トークンなし | `401 ASSIGNMENT_AUTHORIZATION_FAILED` |
| 異なるサブジェクトに対して発行されたトークン | `401 ASSIGNMENT_AUTHORIZATION_FAILED` |

拒否チェックにより、認可が強制されていることが確認されます。以前にダウンロードされた割り当てから取得された可能性がある評価済みのフラグ値ではなく、割り当てリクエストのネットワークレスポンスを確認してください。環境ポリシーを保存しても、署名キーが伝播されたかどうかは検証されません。

割り当てリクエストが `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE` を返す場合(サブジェクトトークンなしのリクエストを含む)、Datadog はプロバイダーの使用可能な署名キーにアクセスできません。プロバイダー設定と JWKS(JSON Web Key Set) を確認し、キーが伝播されるまで時間を置きます。

認可エラーについては、[割り当てダウンロードのトラブルシューティング](#troubleshoot-assignment-downloads)を参照してください。

## 署名キーのローテーション {#rotate-signing-keys}

JWKS には、以前のキー、現在のキー、次のキーなど、互換性のある署名キーを最大 3 つ含めることができます。Datadog は、公開されているすべてのキーを使用してトークンを検証します。

1. 既存のキーを保持したまま、新しい公開キーを JWKS に追加します。新しい `kid` を使用し、既存のキーと同じ `alg` 値を使用します。
2. キーの変更が反映されるまで、少なくとも 15 分間待ちます。
3. 新しいキーで署名されたトークンを使用して割り当てのダウンロードを検証してから、そのキーを使用して代替トークンの発行を開始します。
4. 古い公開キーで署名されたトークンが期限切れになるまで、古い公開キーを公開したままにします。キーが不要になったら削除します。

ローテーション中に無効な JWKS 更新が行われると、以前に公開されたキーが使用され続ける可能性があります。公開されていない新しいキーで署名されたトークンは、`401 ASSIGNMENT_AUTHORIZATION_FAILED` を返します。JWKS を修正し、反映されるまで時間を置いてから、新しいキーで割り当てのダウンロードを検証します。

キーを削除しても、そのキーで署名されたトークンがすべての場所ですぐに無効になるわけではありません。Datadog が JWKS を更新できない場合、以前に公開されたキーが使用可能なままになることがあります。侵害されたキーの取り消しについてサポートが必要な場合は、Datadog 担当者にお問い合わせください。

署名アルゴリズムを変更するにはすべての署名キーを置き換える必要があり、割り当てのダウンロードが中断される可能性があります。

## 割り当てのダウンロードのトラブルシューティング {#troubleshoot-assignment-downloads}

- **`401 ASSIGNMENT_AUTHORIZATION_FAILED`:** トークンが欠落しているか、無効です。署名、`alg`、`kid`、発行者、オーディエンス、サブジェクト、環境 UUID、`feature_flags` ブール値、およびタイムスタンプを確認します。トークンの `alg` は、プロバイダーの署名キーと一致している必要があります。
- **`503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE`:** 検証設定が利用できません。選択したプロバイダーとサポートされている設定を確認します。各署名キーは `alg` を `PS256` または `RS256` として宣言する必要があり、互換性のあるすべてのキーで同じアルゴリズムを使用する必要があります。キーが伝播するまで待ちます。障害が続く場合は、Datadog の担当者にご連絡ください。
- **環境 API エラー:** 環境 API はプロバイダーの登録を確認するものであり、サブジェクトの認可との互換性を確認するものではありません。不明または不正な形式のプロバイダー ID は `400` を返します。利用できないプロバイダーレジストリは `503` を返します。サポートされていないプロバイダー設定により、割り当てリクエストが `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE` を返すことがあります。`409` については、応答の詳細を確認します。認可ポリシーが競合した場合は、再読み込みして再試行するか、重複する環境名やクエリを解消します。

### 認可の失敗と復旧 {#authorization-failures-and-recovery}

認可は新しいダウンロードを制御します。トークンの有効期限が切れただけでは、以前にダウンロードした割り当ては消去されません。`401 ASSIGNMENT_AUTHORIZATION_FAILED` 応答があった場合、またはトークンを含むリクエストのダウンロードがその他の理由で失敗した場合、サポートされている SDK はキャッシュされた割り当てを次のように処理します。

| 利用可能な割り当て | SDK の動作 |
|-----------------------|--------------|
| 同じターゲティングキーに対する有効なキャッシュ済み割り当て | それらの割り当ての提供を継続し、古いデータを使用する状態に移行します。|
| 異なるターゲティングキーに対する割り当て、または有効なキャッシュ済み割り当てがない場合 | アプリケーションが提供するデフォルト値を返し、エラー状態になります。|

復旧するには、リクエストされたサブジェクトと環境に対して有効なトークンを取得し、評価コンテキストを完全に更新してそのトークンを提供します。ダウンロードが成功すると、SDK クライアントやプロバイダーを再作成することなく、通常の評価が復元されます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/feature_flags/client/
[2]: https://app.datadoghq.com/organization-settings/workload-identity-federation
[3]: /ja/api/latest/feature-flags/#list-environments
[4]: /ja/feature_flags/client/javascript/#authorize-assignment-downloads
[5]: /ja/api/latest/feature-flags/update-an-environment/
[6]: /ja/api/latest/feature-flags/get-an-environment/
[7]: /ja/feature_flags/concepts/permissions/
[9]: /ja/api/latest/cloud-authentication/create-a-custom-oidc-provider/
[10]: /ja/api/latest/cloud-authentication/list-all-custom-oidc-providers/
[11]: /ja/feature_flags/client/ios/#authorize-assignment-downloads
[12]: /ja/feature_flags/client/android/#authorize-assignment-downloads