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

サブジェクト認可は、環境の機能フラグ割り当てをダウンロードできるユーザーやアカウントを制御します。これを使用して、割り当てリクエストをアプリケーションで認証されたサブジェクトからのものに限定します。

この設定は、フラグ割り当てへのアクセスを制御します。アプリケーションのAPIやデータへのアクセス確認は、引き続きバックエンド側で行う必要があります。

<div class="alert alert-info">サブジェクト認可はリクエストに応じて利用可能です。アクセスをリクエストするには、Datadog担当者にお問い合わせください。</div>

## 仕組み {#how-it-works}

バックエンドは、認証されたサブジェクトと環境用の署名付きJSON Web Token (JWT) を発行します。SDKは、このトークンを割り当てリクエストに含めます。Datadogはトークンを検証し、新しいフラグ割り当てをSDKに返す前に、そのサブジェクトと環境がリクエストと一致することを確認します。

SDKは、既存のDatadogクライアントトークンと共にJWTを送信します。クライアントトークンはDatadog組織を識別し、JWTはリクエストされたサブジェクトと環境に対する割り当てのダウンロードを認可します。

## 要件 {#requirements}

- Workload Identity Federation (WIF) におけるサブジェクト認可およびカスタム OIDC (OpenID Connect) プロバイダーへのアクセス。
- WIF にカスタム OIDC プロバイダーを登録するための **Workload Identity Federation Write** 権限、および環境を設定するための **Feature Flag Environment Write** 権限。[権限とアクセス制御][7] を参照します。
- 署名付きJWTを発行し、その公開署名鍵をJWKSエンドポイントで公開するバックエンド。

### サポートされているクライアント {#supported-clients}

| SDK | 最小バージョン |
|-----|-----------------|
| [Browser][4] (`@datadog/openfeature-browser`) | `2.4.0` |
| [iOS][11] (`DatadogFlags`) | `3.23.0` |

インストール手順については、[クライアント SDK][1] を参照します。

## サブジェクト認可のセットアップ {#set-up-subject-authorization}

以下の順序でサブジェクト認可をセットアップします。

1. [署名鍵を準備し、JWKS を公開する](#prepare-signing-keys-and-publish-a-jwks)。互換性のある署名鍵を生成または選択し、HTTPS エンドポイントで公開鍵を公開します。
2. [OIDC プロバイダーを登録する](#register-an-oidc-provider)。Datadog に発行者と JWKS URL を登録し、鍵が反映されるまで待ちます。
3. [サブジェクトトークンを発行する](#issue-subject-tokens)。認証されたサブジェクトおよび対象の環境向けに JWT を発行するようにバックエンドを更新します。
4. [クライアントを設定する](#configure-the-client)。JWT を取得し、SDK の評価コンテキストを通じて提供するようにアプリケーションを更新します。
5. [API を通じて認可を有効にする](#enable-authorization-through-the-api)。プロバイダーを環境に関連付け、同じ更新で認可を有効にします。
6. [認可を確認する](#verify-authorization)。有効なリクエストが成功し、トークンが欠落しているか無効なリクエストが拒否されることを確認します。

### 署名鍵の準備と JWKS の公開 {#prepare-signing-keys-and-publish-a-jwks}

署名鍵ペアを生成するか、以下の要件を満たす既存のペアを選択します。秘密鍵はバックエンドに保管します。

JSON Web Key Set (JWKS) エンドポイントで公開署名鍵を公開し、互換性のある署名鍵は 3 つ以下にします。各署名鍵には、指数 65537 の RSA-2048 と、1～128 バイトの一意の `kid` を使用する必要があります。存在する場合、`use` は `sig` である必要があり、`key_ops` は `["verify"]` である必要があります。

すべての署名鍵の `alg` を `PS256` または `RS256` に設定します。プロバイダーの JWKS 内のすべての互換性のある署名鍵は、同じアルゴリズムを宣言する必要があります。`PS256` と `RS256` の両方の署名鍵を含む JWKS は拒否されます。RSA 以外の鍵、および `alg` が欠落しているかサポートされていない鍵は使用されません。

JWKS URL にはパブリック DNS ホスト名とポート 443 の HTTPS を使用し、URL 認証情報、クエリ文字列、フラグメントは含めないでください。エンドポイントは、リダイレクトなしで直接鍵を返す必要があります。

### OIDC プロバイダーの登録 {#register-an-oidc-provider}

Feature Flags 環境と同じ Datadog 組織およびサイトに、専用のカスタム OIDC プロバイダーを登録します。プロバイダー名と発行者 URL は、組織内で一意である必要があります。

UI でプロバイダーを登録するには: 

1. [**Organization Settings > Workload Identity Federation**](組織設定 > Workload Identity Federation) [2] に移動し、[**OIDC Providers**](OIDC プロバイダー) タブをクリックします。
2. [{{< ui >}}Add Provider{{< /ui >}}] をクリックし、以下の設定を入力します: 

   - **[Name](名前):**`Feature Flags Subject Authorization - Staging` のような、プロバイダーのわかりやすい名前。
   - **[Issuer URL](発行者 URL):**バックエンドが JWT の `iss` クレームに含める正確な発行者識別子 (`https://auth.example.com` など)。
   - **[Key discovery](キーの検出):**[**Direct JWKS URL**](直接 JWKS URL) (`direct_jwks`) を選択します。
   - **[JWKS URL]:**公開署名鍵を提供する HTTPS エンドポイント (`https://auth.example.com/.well-known/jwks.json` など)。
   - **[Org routing](組織のルーティング):**[**Org UUID in the token audience**](トークンのオーディエンス内の組織 UUID) を選択します。
   - **[Audiences](オーディエンス):**値は `datadog/<ORG_UUID>` のみ。組織の UUID は、[**Organization Settings > Workload Identity Federation**] で確認します。
   - **[Identity claim](ID クレーム):**デフォルトの `sub` クレームを使用します。カスタム ID クレームマッピングはサポートされていません。
   - **[Required claims](必須クレーム):**クレームマッチャーを 1 つだけ追加します: 
     - **[Claim name](クレーム名):**`feature_flags`
     - **[Match](一致):**[**Exact**](完全一致)
     - **[Value](値):**`true`

3. [{{< ui >}}Create Provider{{< /ui >}}] をクリックします。

API 経由でプロバイダーを登録するには、同じ設定で [Create a Custom OIDC provider API][9] を使用します。

発行者 URL にはパブリック DNS ホスト名とポート 443 の HTTPS を使用し、URL 認証情報、クエリ文字列、フラグメントは含めないでください。

組織専用の発行者を使用します。組織を識別するために追加のクレームを必要とする共有発行者はサポートされていません。

プロバイダーを作成した後、その UUID を取得して保存します: 

- **UI で作成:**[List providers API][10] を使用して、発行者 URL と一致するプロバイダーを見つけ、その `id` をコピーします。このリクエストには、**Workload Identity Federation Read** 権限が必要です。
- **API 経由で作成:**[プロバイダー作成レスポンス][9] から `data.id` をコピーします。

このフローはプロバイダー登録を直接使用するため、WIF アイデンティティマッピング、取り込みマッピング、またはトークン交換は必要ありません。

プロバイダーを登録した後、サブジェクト認可を有効にする前に、署名鍵が反映されるまで少なくとも 15 分間待ちます。

プロバイダー設定は編集できません。認可が有効な環境で使用されているプロバイダーを削除すると、割り当てリクエストが `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE` を返す可能性があります。プロバイダーの置き換え

1. 影響を受ける環境で認可を無効にします。
2. プロバイダーを削除します。
3. 代替プロバイダーを登録し、キーが伝播するまで少なくとも 15 分待ちます。
4. バックエンドのトークン発行を更新し、実行中のアプリケーションでサブジェクトトークンを更新します。
5. 新しいプロバイダーUUIDで認可を有効にします。

### サブジェクトトークンを発行します {#issue-subject-tokens}

[List environments API][3] を使用して、Feature Flags 環境の UUID を取得します。この UUID をトークンの `environment_id` クレームで使用します。

サブジェクトを認証した後、`PS256` または `RS256` 署名を使用してバックエンドから JWT を発行します。JWT ヘッダーは、以下のフィールドのみを受け付けます: 

- `alg`: `PS256` または `RS256` に設定し、プロバイダーの署名キーで宣言された `alg` の値と一致させます。
- `kid`: 署名キーの識別子。1～128 バイトです。
- `typ`: 任意です。含める場合は、`JWT` に設定します。

追加のヘッダーフィールドは拒否されます。

エンコード済みトークン全体は 8,192 バイト以下である必要があります。

例えば、デコードされた JWT ペイロードには以下が含まれます: 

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

例の値を次のように置き換えます: 

- `iss` は、登録済みの発行者 URL と完全に一致する必要があります。
- `aud`プロバイダーのオーディエンスと一致する必要があります。
- `sub`SDK の `targetingKey` と完全に一致する必要があり、空であってはなりません。
- `environment_id`List environments API が返す、英小文字とハイフンで構成された環境 UUID である必要があります。環境名や SDK の環境設定ではありません。
- `feature_flags`Boolean 型の `true` である必要があります。
- `iat`および `exp` は、秒単位の必須の整数 UNIX タイムスタンプです。`iat` を発行時刻に、`exp` をそれより後の有効期限に設定します。存在する場合、`nbf` は `exp` より前の整数である必要があります。トークンは期限切れであってはならず、`iat` と `nbf` は未来の日時であってはなりません。Datadog では、これらのチェックで 30 秒の時刻のずれを許容します。

署名済みトークンを、既存のセッションまたはブートストラップフローを通じて認証済みアプリケーションに返します。署名用の秘密鍵はバックエンドに保管してください。JWT は署名されるものであり、暗号化されるものではありません。シークレットや不要な個人データは省略します。

### クライアントの設定{#configure-the-client}

アプリケーションを更新してバックエンドからサブジェクトトークンを取得し、予約済みの `dd_assignment_token` 評価コンテキスト属性に含めます。有効期限が切れる前に、コンテキスト全体を更新してトークンを置き換えます。SDK のセットアップ、トークンの更新、サブジェクトの変更については、[サポートされているクライアント](#supported-clients)にリンクされているガイドを参照してください。

### API による認可の有効化{#enable-authorization-through-the-api}

その環境で認可を有効にする前に、トークン対応アプリケーションをデプロイします。認可が有効になると、トークンを提供しない古いアプリケーションからのリクエストを含め、有効なトークンがないリクエストは拒否されます。

[Update environment API][5] を使用して、登録済みの OIDC プロバイダーを 1 つ環境に関連付け、同じ更新でサブジェクト認可を有効にします。以下の属性を設定します: 

- `subject_authorization_state`: `enabled` または `disabled`。環境のデフォルトは `disabled` です。
- `subject_authorization_oidc_provider_id`: 登録済みのカスタム OIDC プロバイダーの UUID。[provider creation response][9] または [List providers API][10] から取得します。認可が有効な場合は必須です。

1. 環境 UUID を使用して、[Get environment API][6] で現在の環境設定を取得します。

2. [Update environment API][5] を使用して、同じ環境を更新します。現在の `name`、`queries`、`is_production`、`require_feature_flag_approval` の値をリクエストボディにコピーし、`<OIDC_PROVIDER_ID>` をプロバイダー UUID に置き換えます。この例では、`Production` という名前の本番環境で認可を有効にします: 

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

   更新には `name` と `queries` が必要です。現在の `is_production` と `require_feature_flag_approval` の値を維持するには、両方を含めます。いずれかを省略すると、省略した値が `false` にリセットされます。

Datadog の各サイトで、プロバイダーと環境ポリシーを個別に設定します。そのサイトの組織と環境の UUID を、トークンの `aud` と `environment_id` クレームに使用します。

認可を無効にするには、`subject_authorization_state` を `disabled` に設定して、読み取りと更新の手順を繰り返します。無効にしても、プロバイダーの関連付けは保持されます。関連付けも解除するには、その更新で `subject_authorization_oidc_provider_id` を `null` に設定します。

### 認可の検証{#verify-authorization}

認可を有効にした後、設定済みの SDK で新しい割り当てリクエストを送信し、各ケースのレスポンスを確認します: 

| 提供されたトークン| 予期される割り当てレスポンス|
|----------------|------------------------------|
| リクエストされたサブジェクトと環境に対する有効なトークン| 割り当てリクエストが成功します。|
| トークンなし| `401 ASSIGNMENT_AUTHORIZATION_FAILED` |
| 異なるサブジェクトに対して発行されたトークン| `401 ASSIGNMENT_AUTHORIZATION_FAILED` |

拒否チェックにより、認可が強制されていることが確認されます。以前にダウンロードされた割り当てから取得される可能性がある評価済みのフラグ値ではなく、割り当てリクエストのネットワークレスポンスを確認してください。環境ポリシーを保存しても、署名キーが伝播したかどうかは検証されません。

サブジェクトトークンなしのリクエストを含め、割り当てリクエストが `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE` を返す場合、Datadog はプロバイダーの使用可能な署名キーにアクセスできません。プロバイダー設定と JWKS を確認し、キーが伝播するまで待ちます。

認可エラーについては、[割り当てダウンロードのトラブルシューティング](#troubleshoot-assignment-downloads)を参照してください。

## 署名キーのローテーション{#rotate-signing-keys}

JWKS には、以前、現在、次の署名キーなど、互換性のある署名キーを最大 3 つ含めることができます。Datadog は、公開されているすべてのキーを使用してトークンを検証します。

1. 新しい公開鍵を JWKS に追加し、既存の鍵を保持します。新しい `kid` を使用し、`alg` には既存の鍵と同じ値を使用します。
2. 鍵の変更が伝播するまで少なくとも 15 分待ちます。
3. 新しい鍵で署名されたトークンを使用して割り当てのダウンロードを検証してから、その鍵で代替トークンの発行を開始します。
4. 古い公開鍵で署名されたトークンの有効期限が切れるまで、古い公開鍵を公開したままにします。不要になった鍵を削除します。

ローテーション中に無効な JWKS 更新が行われると、以前に公開された鍵が使用されたままになる可能性があります。未公開の新しい鍵で署名されたトークンは `401 ASSIGNMENT_AUTHORIZATION_FAILED` を返します。JWKS を修正し、変更が伝播するまで待ってから、新しい鍵で割り当てのダウンロードを検証します。

鍵を削除しても、その鍵で署名されたトークンがすべての場所ですぐに無効になるわけではありません。Datadog が JWKS を更新できない場合、以前に公開された鍵が使用可能なままになることがあります。侵害された鍵の取り消しについてサポートが必要な場合は、Datadog 担当者までお問い合わせください。

署名アルゴリズムを変更するには、すべての署名鍵を置き換える必要があり、割り当てのダウンロードが中断される可能性があります。

## 割り当てのダウンロードのトラブルシューティング {#troubleshoot-assignment-downloads}

- **`401 ASSIGNMENT_AUTHORIZATION_FAILED`:** トークンが見つからないか、無効です。署名、`alg`、`kid`、発行者、オーディエンス、サブジェクト、環境 UUID、`feature_flags` Boolean 値、タイムスタンプを確認します。トークンの `alg` は、プロバイダーの署名鍵と一致している必要があります。
- **`503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE`:** 検証設定が利用できません。選択したプロバイダーとサポートされている設定を確認します。各署名鍵は `alg` を `PS256` または `RS256` として宣言する必要があり、互換性のあるすべての鍵は同じアルゴリズムを使用する必要があります。鍵が反映されるまで待ち、それでも失敗が続く場合は Datadog の担当者にご連絡ください。
- **環境 API エラー:** 環境 API はプロバイダーの登録を確認するものであり、サブジェクトの認可との互換性を確認するものではありません。不明または不正な形式のプロバイダー ID は `400` を返します。利用できないプロバイダーレジストリは `503` を返します。サポートされていないプロバイダー設定により、割り当てリクエストが `503 ASSIGNMENT_AUTHORIZATION_UNAVAILABLE` を返すことがあります。`409` については、レスポンスの詳細を確認します。再読み込みして認可ポリシーの競合を再試行するか、重複する環境名やクエリを解消します。

### 認可の失敗と復旧 {#authorization-failures-and-recovery}

認可は新規ダウンロードを制御します。トークンの期限切れだけでは、以前にダウンロードされた割り当てはクリアされません。`401 ASSIGNMENT_AUTHORIZATION_FAILED` レスポンスを受け取った後、またはトークンを含むリクエストのダウンロードがほかの理由で失敗した後、サポートされている SDK はキャッシュされた割り当てを次のように処理します。

| 利用可能な割り当て | SDK の動作 |
|-----------------------|--------------|
| 同じターゲティングキーに対する対象のキャッシュ済み割り当て | それらの割り当ての提供を継続し、ステール状態になります。|
| 異なるターゲティングキーに対する割り当て、または対象のキャッシュ済み割り当てがない場合 | アプリケーションが提供するデフォルト値を返し、エラー状態になります。|

復旧するには、リクエスト対象のサブジェクトと環境に対する有効なトークンを取得し、評価コンテキストを完全に更新してそのトークンを渡します。ダウンロードが成功すると、SDK クライアントやプロバイダーを再作成することなく、通常の評価が復元されます。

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