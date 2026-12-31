---
algolia:
  tags:
  - cross-app access
  - XAA
  - Okta
  - Claude
  - Anthropic
  - ChatGPT
  - OpenAI
  - OIDC
  - AI agent
  - MCP
  - ID-JAG
  - Identity Assertion JWT Authorization Grant
  - Enterprise-Managed Authorization
  - managed authorization
  - managed authentication
  - SAML
description: Okta、Claude、OpenAI、またはその他の信頼できる発行元で組織が承認したユーザーに代わって、AI エージェントが Datadog
  API を呼び出せるように Cross-App Access を設定します。
further_reading:
- link: /mcp_server/setup/
  tag: ドキュメント
  text: Datadog MCP Server のセットアップ
- link: /account_management/org_settings/mobile_third_party_access/
  tag: ドキュメント
  text: モバイルおよびサードパーティアクセス
- link: /account_management/saml/
  tag: ドキュメント
  text: SAML シングルサインオンの設定
- link: https://datatracker.ietf.org/doc/draft-ietf-oauth-identity-assertion-authz-grant/
  tag: 外部サイト
  text: Identity Assertion JWT Authorization Grant
- link: https://modelcontextprotocol.io/extensions/auth/enterprise-managed-authorization
  tag: 外部サイト
  text: MCP Enterprise-Managed Authorization
title: Cross-App Access
---
## 概要 {#overview}

Cross-App Access (XAA) を使用すると、AI エージェントは組織内のユーザーに代わって Datadog API を呼び出せます。これがない場合、すべてのユーザーはブラウザの同意画面を通じて個別にエージェントを承認する必要があります。これを使用すると、管理者が信頼できる発行元を通じて、そのアクセス権を一元的に一度だけ付与します。ユーザーは引き続き自分自身として行動するため、Datadog は通常どおりユーザーの権限を適用し、Audit Trail にアクションを記録します。

### 仕組み {#how-it-works}

XAA フローには 3 つの役割があります。

- **エージェント**は、Datadog API を呼び出す OAuth クライアントです。[Cross-App Access](クロスアプリアクセス) ページの {{< ui >}}Supported agents{{< /ui >}} テーブルには、Datadog がサポートするエージェントが一覧表示されます。いずれのエージェントも、Okta またはカスタム発行元で動作します。Claude 発行元は、Claude エージェントにのみ適用されます。OpenAI 発行元は、ChatGPT エージェントにのみ適用されます。
- **信頼できる発行元**とは、ユーザーの身元を保証するシステムです。発行元は、SAML ID プロバイダー、Claude Auto-Connect を介した Claude、または ChatGPT の managed authorization を介した OpenAI です。
- **Datadog** はデータを所有し、ユーザーのアクセスを検証して、エージェントが使用するアクセストークンを発行します。

XAA フローのステップ:

1. ユーザーはエージェントに、Datadog から情報を取得するよう依頼します。
2. エージェントは発行元に、Datadog を対象として指定した、ID-JAG (Identity Assertion JWT Authorization Grant) という有効期間の短いトークンを要求します。
3. 発行元はユーザーの本人確認を行い、ID-JAG を返します。
4. エージェントは ID-JAG を Datadog に提示します。
5. Datadog は発行元の署名を検証し、ユーザーが組織内に存在することを確認したうえで、ユーザーの権限とエージェントに許可されたスコープに限定されたアクセストークンを返します。
6. エージェントはそのアクセストークンを使用して Datadog API を呼び出します。

各製品で、この機能の名称は異なります。Okta では Cross App Access、Claude と ChatGPT では managed authorization と呼びます。MCP 仕様では Enterprise-Managed Authorization と呼びます。これらの名称はすべて、同じやり取りを指しています。

### 権限と監査{#permissions-and-auditing}

Cross-App Access では、ユーザーができることや Datadog による記録方法ではなく、エージェントがトークンを取得する方法が変わります。

- **権限**: アクセストークンには、ユーザー自身の権限が引き継がれます。エージェントは、ユーザーが読み取りや変更を行えないものを読み取ったり変更したりすることはできません。
- **スコープ**: トークンは、エージェントに許可したスコープにも制限されます。有効なアクセスとは、その2つの重複部分のことです。[Datadog でスコープを制御する](#control-scopes-in-datadog)セクションを参照します。
- **監査イベント**: Datadog は Cross-App Access の認可を [Audit Trail][4] に記録します。その後エージェントが行うアクションは、ユーザーに帰属するものとして記録されます。

### 発行元の選択 {#choose-your-issuer}

発行元によって以降の設定が変わるため、開始前に選択します。

| 組織が                                                  | 使用するもの                              | 設定内容                                                                       |
| --------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------- |
| Datadog への SAML シングルサインオンに Okta を使用する                          | **Okta**                         | Okta がユーザーの身元を保証し、Okta でエージェントを AI エージェントとして登録します             |
| ID プロバイダーでの作業なしで、Claude に接続を管理させたい | **Claude** (Claude Auto-Connect) | Claude が発行元とエージェントの両方を務め、Datadog はメールアドレスでユーザーを照合します   |
| ID プロバイダーでの作業なしで、ChatGPT に接続を管理させたい | **OpenAI**                       | OpenAI が ChatGPT エージェントのユーザーの身元を保証し、Datadog は確認済みのメールアドレスでユーザーを照合します |
| ID-JAG を発行できる別の SAML ID プロバイダーを使用する            | **カスタム発行元**                | ID プロバイダーがユーザーの身元を保証し、トークンのクレームを自分で設定します |

複数の発行元を信頼できます。その場合は、それぞれについて設定を完了してください。

## 前提条件 {#prerequisites}

XAA の設定には Datadog での `org_management` 権限が必要です。また、エージェントを使用する各ユーザーに、組織内の Datadog ユーザーアカウントが必要です。

エージェントの要件は、使用するエージェントによって異なります。Claude の場合、組織が Team または Enterprise プランを利用している必要があり、managed authorization の設定には管理者アクセス権が必要です。ChatGPT の場合、ワークスペースが ChatGPT Business または ChatGPT Enterprise を利用している必要があります。これらのプランでは managed authorization はベータ版です。また、ワークスペースのオーナーまたは管理者である必要があります。

その他の前提条件は、発行元によって異なります。

{{< tabs >}}
{{% tab "Okta" %}}

- 組織で Datadog への SAML シングルサインオンに Okta を使用しています。Okta 発行元は既存の SAML 接続を通じてユーザーを特定するため、接続がないと機能しません。[SAML シングルサインオンの設定][1]を参照します。
- Okta では、各ユーザーがエージェント用の Okta アプリケーションと Datadog 用の Okta アプリケーションの両方に割り当てられていること。
- Okta Super Administrator の権限を持っていること。

[1]: /ja/account_management/saml/

{{% /tab %}}

{{% tab "Claude" %}}

- Claude の各ユーザーのメールアドレスが、Datadog のユーザーハンドルと一致していること。Datadog はこの値に基づいてユーザーを照合するため、アドレスが異なるユーザーは接続できません。

{{% /tab %}}

{{% tab "OpenAI" %}}

- ChatGPT の各ユーザーのメールアドレスが、Datadog のユーザーハンドルと一致していること。Datadog はこの値に基づいてユーザーを照合するため、アドレスが異なるユーザーは接続できません。
- ChatGPT で各ユーザーのメールアドレスが確認済みであること。Datadog は、メールアドレスが未確認の ID-JAG を拒否するため、アドレスが未確認のユーザーは接続できません。
- ChatGPT ワークスペースのオーナーまたは管理者であり、そのワークスペースで Datadog プラグインが利用可能であること。

{{% /tab %}}

{{% tab "カスタム発行元" %}}

- 組織で Datadog への SAML シングルサインオンを使用しており、発行元が SAML ID プロバイダーであること。Datadog はトークン内の SAML ID を使ってユーザーを特定するため、これがないとカスタム発行元は機能しません。[SAML シングルサインオンの設定][1]を参照します。
- 発行元が、[[Set up your issuer](発行元の設定)](#set-up-your-issuer)セクションの **[Custom issuer](カスタム発行元)**タブに記載されたトークン要件を満たす ID-JAG を返すこと。

[1]: /ja/account_management/saml/

{{% /tab %}}
{{< /tabs >}}

## Datadog での Cross-App Access の設定 {#configure-cross-app-access-in-datadog}

発行者を設定する前に、ここから開始します。Datadog は、Cross-App Access を有効にしていない組織のトークンを拒否します。

[{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Cross-App Access{{< /ui >}}][1] に移動します。

{{< img src="account_management/cross_app_access/cross-app-access-settings-2.png" alt="有効化の状態、Allowed issuer URLs の一覧、Org UUID、Supported agents の表を表示する Cross-App Access 設定ページ。" style="width:100%;">}}

### Cross-App Access の有効化 {#enable-cross-app-access}

[{{< ui >}}Enable{{< /ui >}}] をクリックします。これは組織全体に適用されます。後で Cross-App Access をオフにするには、[{{< ui >}}Disable{{< /ui >}}] をクリックします。

### 信頼できる発行者の追加 {#add-trusted-issuers}

Datadog は、{{< ui >}}Allowed issuer URLs{{< /ui >}} の一覧にある発行者からの ID-JAG のみを受け入れます。使用する発行者ごとに 1 つのエントリを追加します。[Set up your issuer](#set-up-your-issuer) セクションに、入力する URL が表示されます。

すべての発行者 URL は `https` を使用し、小文字の完全修飾ドメイン名を含める必要があります。また、IP アドレス、ポート、ユーザー名、クエリ、フラグメントを含めてはなりません。Datadog は、トークンの `iss` クレームが発行者 URL と完全に一致する場合にのみ、そのトークンを受け入れます。

### 信頼できる発行者の削除 {#remove-trusted-issuers}

発行者を信頼しないようにするには、{{< ui >}}Allowed issuer URLs{{< /ui >}} の一覧からその発行者を削除します。Datadog は、その発行者からの新しい ID-JAG の受け入れを直ちに停止します。Datadog がすでに発行したアクセストークンは、有効期限が切れるまで有効です。これらのトークンの有効期限が切れる前にアクセスを取り消すには、[Mobile and Third-Party Access][2] でそのユーザーのアプリケーションへのアクセスを取り消します。

### 組織の UUID のコピー {#copy-your-organization-uuid}

[{{< ui >}}Org UUID{{< /ui >}}] フィールドの値をコピーします。発行者はこの値を `aud_tenant` クレームとして送信します。複数の組織が 1 つの発行者を共有している場合、Datadog はこの値を使ってトークンの対象組織を特定します。

### エージェントのクライアント ID のコピー {#copy-the-agent-client-id}

{{< ui >}}Supported agents{{< /ui >}} テーブルには、Datadog が Cross-App Access 用にサポートするすべてのエージェントと、それぞれが使用する OAuth クライアント ID が記載されています。一部の発行者ではこのクライアント ID が必要です。[Set up your issuer](#set-up-your-issuer) セクションの発行者のタブで、使用する発行者に必要かどうかを確認できます。Datadog はサポート対象のエージェントをこのテーブルに追加するため、別のソースのクライアント ID を再利用せず、このテーブルを確認します。

### Datadog でのスコープの制御 {#control-scopes-in-datadog}

どの発行者を使用しても、スコープの適用を制御するのは Datadog です。トークンが何を要求しても、Datadog で許可されていないスコープは付与されません。

Datadog でエージェントに許可するスコープを設定するには: 

1. [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Mobile and Third-Party Access{{< /ui >}}][2] に移動します。また、Cross-App Access ページの {{< ui >}}Supported agents{{< /ui >}} テーブルで、エージェントの横にある [{{< ui >}}Manage App{{< /ui >}}] をクリックすることもできます。
2. エージェントのアプリケーションを選択し、[{{< ui >}}Scopes{{< /ui >}}] タブを選択します。
3. 各スコープの [{{< ui >}}Allowed{{< /ui >}}] チェックボックスを使用して、エージェントが要求できるスコープを制御します。エージェントが新しいスコープを要求したときにそれを付与するには、[{{< ui >}}Automatically allow new scopes{{< /ui >}}] を選択します。
4. [{{< ui >}}Enable{{< /ui >}}] をクリックして保存します。

**注**: スコープの追加や削除は組織内のすべてのユーザーに影響し、スコープを削除すると、そのスコープに依存する既存の承認が取り消されます。[Application Scope Management][3] を参照してください。

## 発行者の設定 {#set-up-your-issuer}

[Choose your issuer](#choose-your-issuer) セクションで選択した発行者のタブを開きます。

{{< tabs >}}
{{% tab "Okta" %}}

組織がすでに Okta 経由で Datadog にサインインしている場合は、Okta を発行者として使用します。Okta 側の設定については、[Okta's Cross-App Access documentation][1] を参照してください。

#### 交換する値 {#values-you-exchange}

| 値                     | 方向       | 入力場所                                                                                                    |
| ------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------- |
| Datadog 組織 UUID | Datadog から Okta へ | Datadog 用の Okta アプリケーション、{{< ui >}}Machine Assignments{{< /ui >}} タブ > {{< ui >}}Audience/tenant ID{{< /ui >}}  |
| エージェントのクライアント ID           | Datadog から Okta へ | AI エージェントの {{< ui >}}Resource connections{{< /ui >}} タブ、Datadog 用の Okta アプリケーションのクライアント ID フィールド |
| Okta の発行者 URL           | Okta から Datadog へ | [Add trusted issuers](#add-trusted-issuers) セクションを参照してください                                                           |

Datadog 組織 UUID は、Okta が別の箇所で要求する会社 ID とは異なります。

Okta の発行者 URL は、使用する Okta テナントの発行者 URL です。たとえば `https://<YOUR_OKTA_SUBDOMAIN>.okta.com` です:

- URL にはスキームとホストのみを含め、パスや末尾のスラッシュを含めないようにします。
- ホストは `.okta.com`、`.oktapreview.com`、または `.okta-emea.com` のサブドメインである必要があります。Datadog は頂点ドメインを拒否するため、`example.okta.com` は機能しますが、`okta.com` は機能しません。
- `/oauth2/default` などのパスを含む発行者 URL を持つ Okta カスタム認可サーバーはサポートされていません。
- Okta 組織がカスタムドメインからトークンを発行している場合は、代わりに **Custom issuer** タブの手順に従います。

#### Okta の構成 {#configure-okta}

Okta Admin Console で、Super Administrator として以下の手順を完了します。Okta AI Agent administrator ロールには、この構成へのアクセス権がありません。

1. **Datadog 用の Okta アプリケーションをリソースサーバーとして構成します。**そのアプリケーションで [{{< ui >}}Machine Assignments{{< /ui >}}] タブを開き、[{{< ui >}}Callers{{< /ui >}}] タイルを選択して、[{{< ui >}}Cross App Access (XAA){{< /ui >}}] の横にある [{{< ui >}}Edit{{< /ui >}}] をクリックします。XAA を有効にします。[{{< ui >}}Audience/tenant ID{{< /ui >}}] を [組織の UUID のコピー](#copy-your-organization-uuid) セクションの値に設定します。

1. **エージェントを AI エージェントとして登録します。**{{< ui >}}Directory{{< /ui >}} > {{< ui >}}AI agents{{< /ui >}} に移動し、[{{< ui >}}Register AI agent{{< /ui >}}] をクリックします。名前と説明を入力します。{{< ui >}}User access and authentication{{< /ui >}} > {{< ui >}}App assigned to users to access this AI Agent{{< /ui >}} で、エージェントの既存の SAML アプリケーションを選択します。エージェントは、[staged](ステージング中) ステータスで {{< ui >}}AI agents{{< /ui >}} の一覧に表示されます。

1. **エージェントの資格情報を追加します。**AI エージェントの [{{< ui >}}Client registration{{< /ui >}}] タブで、エージェントが使用する登録方法を設定します。利用可能な方法とそれぞれに必要な値については、[Okta の Cross-App Access ドキュメント][1]を参照してください。

1. **エージェントを Datadog 用の Okta アプリケーションに接続します。**AI エージェントの [{{< ui >}}Resource connections{{< /ui >}}] タブで [{{< ui >}}Add resource connection{{< /ui >}}] をクリックし、Datadog 用の Okta アプリケーションを [{{< ui >}}Application instance{{< /ui >}}] として選択します。

    1. [client ID](クライアント ID) フィールドに、[エージェントのクライアント ID のコピー](#copy-the-agent-client-id) セクションの値を入力します。Okta は、エージェントの名前と Datadog 用の Okta アプリケーションの名前から、このフィールドのラベルを作成します。
    1. [{{< ui >}}Scopes{{< /ui >}}] を {{< ui >}}Allow any scope{{< /ui >}} に設定します。この設定により、Okta はエージェントが要求するすべてのスコープをトークンにコピーし、Datadog が何を許可するかを決定します。[Datadog でのスコープの制御](#control-scopes-in-datadog)セクションを参照します。
    1. [{{< ui >}}Add{{< /ui >}}] をクリックします。

    <div class="alert alert-warning">{{< ui >}}Allow specific scopes{{< /ui >}}は使用しないでください。Okta は、リスト外のスコープを含むトークン要求をすべて拒否します。その結果、統合はエラーで失敗し、より制限されたアクセスにフォールバックすることはありません。</div>

1. **エージェントをアクティブ化します。**AIエージェントページで、{{< ui >}}Actions{{< /ui >}}メニューから{{< ui >}}Activate{{< /ui >}}を選択し、Oktaによる確認を待ちます。

1. **Okta の発行者 URL を Datadog に追加します。**[信頼できる発行者の追加](#add-trusted-issuers)セクションを参照します。

1. **エージェントのコネクタとして Datadog を追加します。**手順はエージェントによって異なります。Claude では、プロンプトの下部にある [{{< ui >}}\+{{< /ui >}}] アイコンをクリックし、[{{< ui >}}Add Connector{{< /ui >}}] をクリックします。ディレクトリで **Datadog** を見つけ、コネクタを有効にして、サインインフローを完了します。カスタムコネクタではなく、ディレクトリの Datadog コネクタを使用します。ChatGPT では、Datadog プラグインのマネージド認可を設定し、ID ソースとして [{{< ui >}}Okta{{< /ui >}}] を選択します。このオプションでは、メンバーが Okta の SAML シングルサインオンを通じて ChatGPT にサインインする必要があります。

#### トラブルシューティング{#troubleshooting}

- すべての値が正しいように見えるのにトークン交換が失敗する場合は、エージェントの資格情報が [{{< ui >}}Client registration{{< /ui >}}] タブで有効になっていることを確認します。資格情報が有効になるまで Okta はトークンを発行せず、これが初回のセットアップが失敗する最も一般的な原因です。
- Okta がスコープエラーでトークン要求を拒否する場合は、[{{< ui >}}Scopes{{< /ui >}}] がスコープのリストではなく [{{< ui >}}Allow any scope{{< /ui >}}] に設定されていることを確認します。
- Okta が、エージェントがユーザーサインオンに古い方法を使用していると警告する場合は、[Okta の AI エージェントからアプリへの XAA 設定に関するガイダンス][2]を参照します。単一の SAML リンクを持つエージェントは、変更なしで引き続き動作します。
- Okta は、シングルサインオン内で XAA に対して発行する ID-JAG トークンの数を制限しています。現在の制限については、[Okta の AI エージェントからアプリへの XAA 設定に関するガイダンス][2]を参照します。使用量がこの制限を超える場合は、Okta のアカウントチームにお問い合わせください。
- Cross-App Access を有効にする前にユーザーがサインインしていた場合は、エージェントからサインアウトして再度サインインするように伝えてください。以前に確立されたセッションには、エージェントが必要とする ID トークンが含まれていません。

[1]: https://help.okta.com/oie/en-us/content/topics/apps/apps-cross-app-access.htm
[2]: https://developer.okta.com/docs/guides/xaa-agent-to-app/main/

{{% /tab %}}

{{% tab "Claude" %}}

Claude で Datadog コネクタを一元管理する場合は、Claude を発行者 (Claude Auto-Connect) として使用します。Claude 側の設定については、Claude ヘルプセンターの [組織全体で MCP コネクタを承認する][1]を参照します。

#### 交換する値 {#values-you-exchange-1}

| 値                     | 方向         | 入力場所                                                                                                                  |
| ------------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Datadog 組織 UUID | Datadog から Claude へ | Datadog コネクタ、{{< ui >}}Managed authorization{{< /ui >}} > {{< ui >}}Claude-issued{{< /ui >}} > {{< ui >}}Tenant ID{{< /ui >}} |
| Claude 発行者 URL         | Claude から Datadog へ | [信頼できる発行者の追加](#add-trusted-issuers)セクションを参照します                                                                         |

Claude はエージェントクライアント ID を必要としません。

Claude の発行者 URL を見つけるには、Claude で Datadog コネクタを開き、[{{< ui >}}Managed authorization{{< /ui >}}] > [{{< ui >}}Claude-issued{{< /ui >}}] に移動します。そこに表示される {{< ui >}}Issuer URL{{< /ui >}} は、ホスト `claude.ai` または `identity.anthropic.com` を使用し、その後に Claude 組織のパスが続きます。Datadog は、これらのホストのサブドメインを拒否します。Claude に表示されている URL をそのままコピーします。

#### Claude の設定{#configure-claude}

管理者として Claude で以下の手順を完了します。

1. Claude で、[[{{< ui >}}Organization settings{{< /ui >}}] > [{{< ui >}}Connectors{{< /ui >}}]][2]に移動し、[**Datadog**] を選択します。
1. [{{< ui >}}Configuration{{< /ui >}}] タブで、[{{< ui >}}Managed authorization{{< /ui >}}] の横にある [{{< ui >}}Set up{{< /ui >}}] をクリックします。
1. [{{< ui >}}Connect{{< /ui >}}] ステップの [{{< ui >}}Identity source{{< /ui >}}] で、[{{< ui >}}Claude-issued{{< /ui >}}] を選択します。
1. [{{< ui >}}Tenant ID{{< /ui >}}] フィールドに、[組織 UUID のコピー](#copy-your-organization-uuid)セクションの値を入力します。
1. {{< ui >}}Claude-issued{{< /ui >}}の下に表示されている {{< ui >}}Issuer URL{{< /ui >}} をコピーし、Datadog の [{{< ui >}}Allowed issuer URLs{{< /ui >}}] リストに追加します。[信頼できる発行者の追加](#add-trusted-issuers)セクションを参照します。
1. [{{< ui >}}Run test{{< /ui >}}] をクリックし、すべてのステップが正常に完了することを確認します。
1. [{{< ui >}}Roles{{< /ui >}}] ステップで、Datadog コネクタを受け取るユーザーを選択します。1つのチームで試験運用を行うには、そのチームのカスタムロールのみを選択し、組み込みロールは選択解除したままにします。
1. [{{< ui >}}Scopes{{< /ui >}}] ステップで、Claude が要求できる Datadog のスコープを選択します。
1. [{{< ui >}}Save & turn on{{< /ui >}}] をクリックします。

選択したロールのユーザーは、Claude に初めてサインインしたときに Datadog コネクタを受け取ります。

[{{< ui >}}Scopes{{< /ui >}}] ステップで選択したスコープによって、Claude が要求する内容が制限されます。Datadog は、要求されたスコープのうち Datadog でも許可されているもののみを付与し、それ以外の要求されたスコープはリクエストを失敗させることなく除外します。[Datadog でのスコープの制御](#control-scopes-in-datadog)セクションを参照します。

#### トラブルシューティング {#troubleshooting-1}

- 要求が失敗し、[Audit Trail](監査証跡) に理由 `user_not_resolved` とともに `Cross-app access authorization denied` が表示される場合、Claude のユーザーのメールアドレスが組織内の Datadog ユーザーハンドルと一致していません。両者が一致するようにメールアドレスを更新します。
- Cross-App Access を有効にする前にユーザーがサインインしていた場合は、Claude からサインアウトして再度サインインするように伝えてください。以前に確立されたセッションには、エージェントが必要とする ID トークンが含まれていません。

[1]: https://support.claude.com/en/articles/15537633-authorize-mcp-connectors-for-your-entire-organization
[2]: https://claude.ai/admin-settings/connectors

{{% /tab %}}

{{% tab "OpenAI" %}}

ChatGPT がエージェントであり、ChatGPT ワークスペースで Datadog プラグインを一元管理している場合は、発行者として OpenAI を使用します。OpenAI が ID-JAG を発行し、ChatGPT がそれを提示するため、ユーザーが個別に Datadog を承認する必要はありません。Datadog は、ID-JAG 内の検証済みメールアドレスによって各ユーザーを照合します。

#### 交換する値 {#values-you-exchange-2}

| 値                     | 方向          | 入力場所                                                                                                                 |
| ------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Datadog 組織 UUID | Datadog から ChatGPT へ | Datadog プラグイン、{{< ui >}}Managed authorization{{< /ui >}} > {{< ui >}}OpenAI{{< /ui >}} > {{< ui >}}Tenant ID{{< /ui >}} |
| OpenAI 発行者 URL         | ChatGPT から Datadog へ | [信頼できる発行者の追加](#add-trusted-issuers)セクションを参照します                                                                           |

ChatGPT はエージェントクライアント ID を必要としません。ChatGPT は Datadog に独自のクライアントを登録し、`client_id` クレームを自身で設定します。

OpenAI の発行者 URL は、単一の ChatGPT ワークスペースに限定されます。これは `https://auth.openai.com/issuers/<WORKSPACE_ID>` という形式をとります。ここで、`<WORKSPACE_ID>` は設定中のワークスペースの UUID です。ChatGPT はセットアップ中にこの URL を表示します。手動で作成せず、そこからコピーします。Datadog は、この URL に次のルールを適用します。

- パスは `/issuers/` の後にワークスペース ID を続けたものにする必要があります。末尾にスラッシュや追加のパスセグメントを付けません。
- すべての ChatGPT ワークスペースが共有しているため、Datadog はホスト名のみの `https://auth.openai.com` を拒否します。
- Datadog は `auth.openai.com` のサブドメインを拒否します。

#### ChatGPT の設定 {#configure-chatgpt}

ワークスペースのオーナーまたは管理者として、ChatGPT で以下の手順を実行します。

1. ChatGPT でプロフィールメニューを開き、[{{< ui >}}Workspace settings{{< /ui >}}] > [{{< ui >}}Plugins{{< /ui >}}] に移動します。
1. [{{< ui >}}Plugins{{< /ui >}}] ページの上部で、[{{< ui >}}Set up{{< /ui >}}] をクリックします。リスト内で、**Datadog** の横にある [{{< ui >}}Set up{{< /ui >}}] をクリックします。
1. Datadog プラグインページで、[{{< ui >}}Managed authorization{{< /ui >}}] の下にある [{{< ui >}}Set up{{< /ui >}}] をクリックします。
1. [{{< ui >}}Choose an identity source{{< /ui >}}] で [{{< ui >}}OpenAI{{< /ui >}}] を選択し、[{{< ui >}}Continue{{< /ui >}}] をクリックします。
1. [{{< ui >}}Issuer URL{{< /ui >}}] をコピーし、Datadog の [{{< ui >}}Allowed issuer URLs{{< /ui >}}] リストに追加します。[信頼できる発行者を追加](#add-trusted-issuers)セクションを参照してください。
1. [{{< ui >}}Tenant ID{{< /ui >}}] フィールドに、[組織の UUID をコピー](#copy-your-organization-uuid)セクションの値を入力します。
1. [{{< ui >}}Run test{{< /ui >}}] をクリックします。テストが成功したら、求められた場合は [{{< ui >}}Continue{{< /ui >}}] をクリックします。
1. ChatGPT Enterprise では、[{{< ui >}}Everyone with plugin access{{< /ui >}}] または [{{< ui >}}Specific roles{{< /ui >}}] を選択します。ChatGPT Business では、プラグインへのアクセス権を持つすべてのユーザーに自動サインインが適用されます。
1. ChatGPT に [{{< ui >}}Installation{{< /ui >}}] が表示されたら、[{{< ui >}}Available to install{{< /ui >}}] または [{{< ui >}}Installed by default{{< /ui >}}] を選択します。
1. [{{< ui >}}Enable{{< /ui >}}] または [{{< ui >}}Enable and install{{< /ui >}}] をクリックします。

接続するユーザーを変更したり、接続をオフにしたりするには、[{{< ui >}}Workspace settings{{< /ui >}}] > [{{< ui >}}Plugins{{< /ui >}}] で **Datadog** を選択します。次に、[{{< ui >}}Managed authorization{{< /ui >}}] の下にある [{{< ui >}}Manage{{< /ui >}}] をクリックします。

ChatGPT で個別認証を通じて Datadog にすでに接続しているユーザーは、次回の再認証時に管理対象の認証に切り替わります。

#### トラブルシューティング{#troubleshooting-2}

- 発行者 URL を追加する際に Datadog がその URL を拒否する場合は、URL がワークスペース ID で終わっていることを確認してください。ホスト名のみの `https://auth.openai.com` は有効な発行者 URL ではありません。
- リクエストが失敗し、監査証跡に理由 `user_not_resolved` を伴う `Cross-app access authorization denied` が表示される場合、ChatGPT のユーザーのメールアドレスが組織内の Datadog ユーザーハンドルと一致していません。両者が一致するようにメールアドレスを更新します。
- リクエストが `invalid_grant` で失敗し、メッセージ `The assertion's email is not verified.` が表示される場合、そのユーザーのメールアドレスは ChatGPT で検証されていません。ユーザーにメールアドレスを検証してもらい、リクエストを再試行します。
- Cross-App Access を有効にする前にユーザーがサインインしていた場合は、ChatGPT からサインアウトして再度サインインしてもらいます。以前に確立されたセッションには、エージェントが必要とする ID トークンが含まれていません。

{{% /tab %}}

{{% tab "カスタム発行者" %}}

カスタム発行者とは、SAML を通じて組織にサインインするユーザーに対して ID-JAG を発行する、Okta、Claude、OpenAI 以外の ID プロバイダーのことです。カスタム発行者は単純な OIDC 統合ではありません。Datadog は発行者の OpenID 構成を署名キーの取得にのみ使用し、トークン内の SAML ID を通じて各ユーザーを識別します。カスタムドメインからトークンを発行する Okta 組織は、カスタム発行者です。

#### 交換する値 {#values-you-exchange-3}

| 値                     | 方向         | 入力場所                                          |
| ------------------------- | ----------------- | ----------------------------------------------------------- |
| Datadog 組織 UUID | Datadog から発行者へ | ID-JAG の `aud_tenant` クレーム                        |
| エージェントクライアント ID           | Datadog から発行者へ | ID-JAG の `client_id` クレーム                         |
| カスタム発行者 URL         | 発行者から Datadog へ | [信頼できる発行者を追加](#add-trusted-issuers)セクションを参照 |

カスタム発行者 URL は、発行者の `/.well-known/openid-configuration` ドキュメントにある `issuer` の値です。パスや末尾のスラッシュも含め、1 文字ずつそのまま入力します。Datadog は、Datadog に属するホスト名、`.internal` や `.local` などの内部専用名、および `https://accounts.google.com` のように多くの無関係なテナントが署名に使用する共有発行者を拒否します。

#### トークンの要件 {#token-requirements}

エージェントは、OAuth 2.0 Token Exchange ([RFC 8693][2]) を使用して発行者に ID-JAG を要求し、トークンタイプ `urn:ietf:params:oauth:token-type:id-jag` を指定します。次に、エージェントは JWT ベアラーグラント ([RFC 7523][3]) を使用して、ID-JAG を Datadog に提示します。この交換のために、それぞれのドキュメントに記載されているとおりに発行者とエージェントを構成します。

これらの要件を満たす ID-JAG を Datadog 用に発行するように、発行者を構成します。

- **ディスカバリー**: 発行者は、発行者 URL の下に `/.well-known/openid-configuration` を公開します。その `issuer` 値は Datadog に追加した発行者 URL と一致し、その `jwks_uri` は発行者と同じホスト上にあります。Datadog は、パブリックインターネット経由で両方に到達できる必要があります。その署名キーでトークンに署名する前に、`jwks_uri` で署名キーを公開します。
- **署名**: トークンの `typ` ヘッダーは `oauth-id-jag+jwt` です。発行者は、`jwks_uri` で公開されているキーを使用して、非対称アルゴリズム (2048 ビットから 4096 ビットのキーを使用する RSA、ECDSA、または EdDSA) でトークンに署名します。キーと一致する `kid` ヘッダーを含めます。
- **オーディエンス**: `aud` クレームは、Datadog サイトの Datadog 認証サーバー URL で、{{< region-param key="mcp_xaa_issuer_url" code="true" >}}`aud_tenant` クレームは、[組織の UUID をコピーする](#copy-your-organization-uuid)セクションの値です。
- **クライアント**: `client_id` クレームは、[エージェントクライアント ID をコピーする](#copy-the-agent-client-id)セクションのエージェントクライアント ID です。
- **ユーザー**: `sub_id` クレームは、SAML アサーションによってユーザーを識別します。`format` は `saml-nameid` に、`nameid` はユーザーの Datadog ハンドルに、`nameid_format` は `urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress` に、`issuer` は Datadog 組織用に構成された SAML ID プロバイダーのエンティティ ID に設定します。Datadog は SAML に対して `emailAddress` NameID 形式を要求します。SAML ドキュメントの [サポートされている属性][1] を参照してください。
- **有効期間**: トークンには `exp`、`iat`、および一意の `jti` が含まれます。`exp` クレームは、`iat` から 24 時間以内です。Datadog は、期限切れのトークンおよびすでに確認済みの `jti` を拒否します。

次の例は、これらの要件を満たす ID-JAG のデコードされたヘッダーとペイロードを示しています。各プレースホルダーを独自の値に置き換え、`<DATADOG_AUTHORIZATION_SERVER_URL>` を {{< region-param key="mcp_xaa_issuer_url" code="true" >}}.

ヘッダー: 

```json
{
    "typ": "oauth-id-jag+jwt",
    "alg": "RS256",
    "kid": "<YOUR_SIGNING_KEY_ID>"
}
```

ペイロード: 

```json
{
    "iss": "<YOUR_ISSUER_URL>",
    "aud": "<DATADOG_AUTHORIZATION_SERVER_URL>",
    "aud_tenant": "<YOUR_DATADOG_ORG_UUID>",
    "client_id": "<AGENT_CLIENT_ID>",
    "sub_id": {
        "format": "saml-nameid",
        "nameid": "<USER_DATADOG_HANDLE>",
        "nameid_format": "urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress",
        "issuer": "<YOUR_SAML_IDP_ENTITY_ID>"
    },
    "jti": "<UNIQUE_TOKEN_ID>",
    "iat": 1762300000,
    "exp": 1762300300
}
```

#### トラブルシューティング{#troubleshooting-3}

- Datadog がトークンの SAML `issuer` を拒否する場合は、Datadog 組織の SAML 設定で構成された ID プロバイダーと完全に一致していることを確認します。1 つの ID プロバイダーテナントで Datadog 用の複数のアプリケーションをホストでき、それぞれに独自のエンティティ ID があります。
- ユーザーが見つからない場合は、`nameid` がユーザーの Datadog ハンドルと完全に一致していることを確認します。

[1]: /ja/account_management/saml/#supported-attributes
[2]: https://datatracker.ietf.org/doc/html/rfc8693
[3]: https://datatracker.ietf.org/doc/html/rfc7523

{{% /tab %}}
{{< /tabs >}}

## 構成の確認{#verify-the-configuration}

発行元 URL を Datadog に保存するだけでは、接続が機能することの確認にはなりません。発行元を設定した後、前提条件を満たすユーザーとしてエージェントにサインインし、Datadog を呼び出すリクエストを実行します。呼び出しが成功すれば、発行元がトークンを発行し、Datadog がそれを受け入れ、ユーザーを特定するまでの一連の処理が確認できます。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/cross-app-access
[2]: https://app.datadoghq.com/organization-settings/oauth-applications
[3]: /ja/account_management/org_settings/mobile_third_party_access/#application-scope-management
[4]: /ja/account_management/audit_trail/