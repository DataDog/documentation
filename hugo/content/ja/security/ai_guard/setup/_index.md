---
aliases:
- /ja/security/ai_guard/onboarding/
description: AI Guard を設定して、AI エージェントの安全でないプロンプト、応答、ツール呼び出しを評価してブロックします。
further_reading:
- link: https://www.datadoghq.com/blog/detect-when-your-ai-agent-copies-a-self-replicating-prompt-injection/
  tag: ブログ
  text: AI エージェントによる自己複製型プロンプトインジェクションのコピーを検知
title: AI Guard の設定
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">AI Guard は、以下の環境では利用できません {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

AI Guard を設定して、エージェントのプロンプト、応答、ツール呼び出しの脅威評価を開始します。セットアップ後はデフォルトのポリシーがすべての評価を監視し、準備ができたら[安全でないリクエストのブロックを開始][1]できます。

AI Guard は、自動統合、手動統合、SDK、または HTTP API を通じて AI エージェントに接続します。設定方法は統合方法によって異なります: 

- **自動統合、手動統合、および SDK**: すべての手順を完了します。ステップ 3 では、エージェントの言語とライブラリに適した方法を選択します。
- **HTTP API**: ステップ 1 で権限を確認し、ステップ 2 でキーを作成してから、[HTTP API][8] の手順に従います。残りの手順は HTTP API には適用されません。

AI Guard は、各エージェントを個別のサービスとして保護します。保護するすべてのサービスに対して、これらの手順を完了します。

## 1. 前提条件の確認 {#prerequisites}

AI Guard に必要な Datadog の権限、Datadog Agent、Datadog SDK のバージョンが揃っていることを確認します。HTTP API には権限のみが必要です。

### 権限 {#permissions}

一部の設定手順には、特定の Datadog 権限が必要です。管理者が、これらの権限を持つロールを作成して割り当てる必要がある場合があります。

| 権限 | ID | タイプ | 説明 |
| --- | --- | --- | --- |
| {{< ui >}}AI Guard Evaluate{{< /ui >}} | `ai_guard_evaluate` | 書き込み | AI Guard 評価 API の呼び出しと、`ai_guard_evaluate` スコープを持つアプリケーションキーの作成に必要です。|
| {{< ui >}}AI Guard View{{< /ui >}} | `ai_guard_view` | 読み取り | シグナル、スパン、読み取り専用設定を含む AI Guard UI の表示に必要です。|
| {{< ui >}}AI Guard Write{{< /ui >}} | `ai_guard_write` | 書き込み | ポリシー、カスタムルール、機密データスキャンなどの AI Guard 設定の変更に必要です。|
| {{< ui >}}Security Notification Rules Read{{< /ui >}} | `security_monitoring_notification_profiles_read` | 読み取り | AI Guard セキュリティシグナルの通知ルールの表示に必要です。|
| {{< ui >}}Security Notification Rules Write{{< /ui >}} | `security_monitoring_notification_profiles_write` | 書き込み | AI Guard セキュリティシグナルの通知ルールの作成と編集に必要です。|
| {{< ui >}}Security Rules Read{{< /ui >}} | `security_monitoring_rules_read` | 読み取り | AI Guard 検出ルールの表示に必要です。|
| {{< ui >}}Security Rules Write{{< /ui >}} | `security_monitoring_rules_write` | 書き込み | AI Guard 検出ルールの作成と編集に必要です。|
| {{< ui >}}Security Signals Read{{< /ui >}} | `security_monitoring_signals_read` | 読み取り | AI Guard セキュリティシグナルの表示に必要です。|
| {{< ui >}}Security Signals Write{{< /ui >}} | `security_monitoring_signals_write` | 書き込み | AI Guard セキュリティシグナルのトリアージに必要です。|
| {{< ui >}}User Access Manage{{< /ui >}} | `user_access_manage` | 書き込み | Data Access Control を使用して AI Guard スパンへのアクセスを制限する場合にのみ必要です。|

### Datadog Agent および Datadog SDK {#datadog-agent-and-datadog-sdk}

自動統合、手動統合、および SDK は Datadog SDK 上で実行され、Datadog Agent を通じて AI Guard データを送信します。Agent が実行されており、アプリケーションから到達可能である必要があります。HTTP API には Datadog Agent や Datadog SDK は不要です。

AI Guard には、以下の最小 Datadog SDK バージョンが必要です: 

| 言語 | Datadog SDK | 最小バージョン |
| --- | --- | --- |
| Python | `dd-trace-py` | 4.13.0 |
| Node.js | `dd-trace-js` | 5.122.0 または 6.11.0 |
| Java | `dd-trace-java` | 1.54.0 |
| Ruby | `dd-trace-rb` | 2.44.0 |

ストリーミングレスポンスの評価や機密データの秘匿化など、一部の機能にはより新しいバージョンが必要です。各ページにそれぞれの要件が記載されています。

AI Guard のすべての機能を活用するには、使用する言語に対応した最新バージョンの Datadog SDK を使用します。

<div class="alert alert-info">
<p>デフォルトでは、Datadog SDK と Agent を実行すると、AI Guard とは別に課金される他の Datadog 製品も有効になります:</p>
<ul>
<li>Datadog SDK は完全な APM トレースを送信します。
<ul>
<li>APM トレースを無効にしつつ AI Guard を維持するには、 <code>DD_APM_TRACING_ENABLED=false</code>。AI Guard のスパンは引き続き Datadog に到達し、 <code>AI Guard Default</code> 保持フィルターは、それらをインデックス付きスパンとして課金せずに 30 日間保持します。</li>
<li>設定しないでください <code>DD_TRACE_ENABLED=false</code>、その設定は AI Guard のスパンと統合も無効にするためです。</li>
</ul>
</li>
<li>Agent は Infrastructure Monitoring データを報告します。Infrastructure Monitoring を無効にするには、 <code>DD_INFRASTRUCTURE_MODE=none</code>。この設定には Agent 7.77.0 以降が必要です。</li>
</ul>
</div>

## 2. API キーとアプリケーションキーの作成 {#create-keys}

AI Guard はすべての評価を Datadog API キーとアプリケーションキーで認証するため、アプリケーションが評価を送信するには両方のキーが必要です。

1. API キーとアプリケーションキーを作成します。[API およびアプリケーションキー][2]を参照します。
1. アプリケーションキーに[スコープ][3]を追加する際は、`ai_guard_evaluate` スコープを追加します。アプリケーションキーを作成するユーザーには、{{< ui >}}AI Guard Evaluate{{< /ui >}}権限が必要です。
1. アプリケーションが環境変数を読み取る場所に両方のキーを保存します。各インテグレーションのページには、設定する変数が一覧表示されています。

## 3. アプリケーションのインストルメント化 {#instrumentation}

AI Guard がモデルトラフィックを評価できるように、各 AI エージェントを、その言語とライブラリに対応する統合方法でインストルメント化します。

AI Guard は、保護対象の各エージェントを `DD_SERVICE` と `DD_ENV` の値で識別し、サービスと環境ごとにポリシーを適用します。エージェントが APM に報告するサービス名と同じサービス名を使用します。AI Guard の [{{< ui >}}Discover{{< /ui >}}] タブには、組織内の AI エージェントサービスが一覧表示され、AI Guard が保護するサービスがサービス名に基づいて示されます。

### エージェントの言語とライブラリの確認 {#find-the-agent-language-and-libraries}

エージェントが使用する言語や AI ライブラリがわからない場合は、その APM サービスページを確認します。

1. {{< ui >}}APM{{< /ui >}} で、エージェントのサービスページを開きます。
1. サービス名の横にある言語アイコンを探します。
1. [{{< ui >}}operation{{< /ui >}}] ドロップダウンを開きます。`openai.request`、`anthropic.request`、`langchain.request`、または `litellm.request` などの操作で、エージェントが呼び出す AI ライブラリが表示されます。

### 統合方法の選択 {#choose-an-integration-method}

適切な統合方法は、エージェントがどのようにモデルにアクセスするか、またエージェントがどの言語やライブラリを使用しているかによって異なります。エージェントに適用される最初の統合方法を選択します: 

1. エージェントのモデルトラフィックが LiteLLM Proxy を経由する場合は、[LiteLLM Proxy 統合][4]を使用します。
1. エージェントがこれらの AI フレームワークまたはクライアントライブラリのいずれかを使用している場合は、対応する[自動統合][5]または[手動統合][6]を使用します: 

   | フレームワークまたはライブラリ | 言語 | 方法 |
   | --- | --- | --- |
   | LangChain | Python | 自動インテグレーション |
   | OpenAI SDK | Python, Node.js | Automatic integration |
   | Anthropic SDK | Python, Node.js | Automatic integration |
   | AI SDK | Node.js | 自動インテグレーション |
   | RubyLLM | Ruby | 自動インテグレーション |
   | Amazon Strands | Python | 手動インテグレーション |

1. エージェントのフレームワークに対応するインテグレーションがなく、エージェントが Python、Node.js、Java、または Ruby で記述されている場合は、[SDK][7] を使用します。
1. これらのいずれにも該当しない場合は、[HTTP API][8] を使用します。HTTP API の評価ではスパンが作成されないため、Datadog の AI Guard ページには表示されず、シグナルも生成されません。残りのセットアップ手順をスキップし、代わりに HTTP API の手順に従います。

## 4. (オプション) AI Guard スパンへのアクセス制限 {#limit-access}

AI Guard スパンにはエージェントの機密性の高いプロンプト、応答、ツール呼び出しデータが含まれる可能性があるため、必要に応じてスパンを表示できるユーザーを制限します。

このタスクを完了するには、{{< ui >}}User Access Manage{{< /ui >}} 権限が必要です。

1. {{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Data Access Control{{< /ui >}} で、{{< ui >}}APM data{{< /ui >}} にスコープを限定した制限付きデータセットを作成します。
1. フィルター `resource_name:ai_guard` を適用します。
1. 特定のロールまたはチームにデータセットへのアクセス権を付与します。

## セットアップの確認 {#verify}

AI Guard が自動インテグレーション、手動インテグレーション、および SDK からのエージェントトラフィックを評価していることを確認します。

HTTP API の評価は、{{< ui >}}Discover{{< /ui >}} または {{< ui >}}Investigate{{< /ui >}} タブには表示されません。HTTP API のセットアップを確認するには、[HTTP API のセットアップを確認する][10] を参照します。

1. エージェント経由で複数のリクエストを送信します。
1. AI Guard で、セットアップを確認します: 
   - {{< ui >}}Discover{{< /ui >}} タブで、エージェントサービスを探します。評価が届くと、サービスは {{< ui >}}Protected by AI Guard{{< /ui >}} の下に表示されます。
   - {{< ui >}}Investigate{{< /ui >}} タブで、エージェントの評価が表示されることを確認します。

## トラブルシューティング: AI Guard スパンが表示されない {#troubleshooting-ai-guard-spans-dont-appear}

エージェントの AI Guard スパンが表示されない場合は、以下の原因を順番に確認します: 

1. **AI Guard が有効になっていません。**`DD_AI_GUARD_ENABLED=true`この変数のデフォルト値は `false` で、設定されていない場合は以下のようになります: 
   - 自動インテグレーションは何も評価しません。
   - Node.js、Java、Ruby の SDK 呼び出しは、AI Guard を呼び出さずに `ALLOW` を返します。
   - 手動インテグレーションと Python SDK の呼び出しでは引き続き評価が行われますが、AI Guard スパンには評価されたメッセージが含まれません。
1. **キーが無効であるか、スコープが不足しています。**評価呼び出しが 401 エラーで失敗する場合は、API キーとアプリケーションキーが有効であることを確認します。評価呼び出しが 403 エラーで失敗する場合は、アプリケーションキーに `ai_guard_evaluate` スコープがあることを確認します。
1. **Agent に接続できません。**Datadog Agent が実行中で、アプリケーションから接続できることを確認します。
1. **デフォルトの保持フィルターが無効になっているか、変更されています。**`AI Guard Default` 保持フィルターは AI Guard スパンを保持します。フィルターが無効になっているか、クエリが AI Guard スパンに一致しなくなった場合、スパンは表示されません。フィルターを再度有効にするか、復元します。詳細については、トレース保持ページの [デフォルトの保持フィルター][11] セクションを参照します。
1. **サービスまたは環境が設定されていません。**AI Guard がエージェントをそのポリシーと照合し、Discover に表示できるように、`DD_SERVICE` と `DD_ENV` が設定されていることを確認します。

Datadog SDK が AI Guard に到達していることを確認するには、サービスの `datadog.ai_guard.evaluations` メトリクスを確認します。メトリクスが 0 を超えているのにスパンが表示されない場合、原因は AI Guard ではなくスパンの保持です。

[1]: /ja/security/ai_guard/policies/#blocking-policy
[2]: /ja/account_management/api-app-keys/
[3]: /ja/account_management/api-app-keys/#scopes
[4]: /ja/security/ai_guard/setup/manual_integrations/#litellm-proxy
[5]: /ja/security/ai_guard/setup/automatic_integrations/
[6]: /ja/security/ai_guard/setup/manual_integrations/
[7]: /ja/security/ai_guard/setup/sdk/
[8]: /ja/security/ai_guard/setup/http_api/
[10]: /ja/security/ai_guard/setup/http_api/#verify
[11]: /ja/tracing/trace_pipeline/trace_retention/#default-retention-filters

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}