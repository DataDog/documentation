---
aliases:
- /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/linux/
code_lang: linux
code_lang_weight: 0
further_reading:
- link: /tracing/metrics/runtime_metrics/
  tag: ドキュメント
  text: ランタイムメトリクスの有効化
- link: https://www.datadoghq.com/blog/single-step-instrumentation-rules/
  tag: ブログ
  text: Single Step Instrumentation ルールによるホスト間のサービストレーシング管理
- link: https://www.datadoghq.com/blog/how-american-family-insurance-untangled-service-detection-for-hundreds-of-java-apps-with-datadog-apm/
  tag: ブログ
  text: Datadog APM(アプリケーションパフォーマンスモニタリング) を使用して数百の Java アプリのサービス検出を整理した American
    Family Insurance の事例
title: Linux での Single Step APM Instrumentation
type: multi-code-lang
---
## 概要 {#overview}

Linux ホストまたは VM(仮想マシン) では、APM 向けの Single Step Instrumentation (SSI) を使用して、追加の設定なしに Datadog Agent のインストールとアプリケーションの[インスツルメント][14]を 1 ステップで行えます。

{{< skill-callout
    title="Agent を使用した APM のセットアップ"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

## アプリケーションでの APM の有効化 {#enable-apm-on-your-applications}

<div class="alert alert-info">進める前に、<a href="https://docs.datadoghq.com/tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/">SSI 互換性ガイド</a>を確認し、環境に互換性があることを確認してください。</div>

### 新規 Agent のインストール {#new-agent-installation}

Datadog Agent をまだインストールしていない場合は、Agent のインストールと SSI の有効化を 1 ステップで行います。

1. Linux ホストまたは VM で次のコマンドを実行します: 

   ```shell
   DD_API_KEY=<YOUR_DD_API_KEY> \
   DD_SITE="{{< region-param key="dd_site" >}}" \
   DD_APM_INSTRUMENTATION_ENABLED=host \
   bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
   ```

   Replace `<YOUR_DD_API_KEY>` with your [Datadog API key][22]. The command installs or updates the Agent and the SSI packages.

   By default, SSI installs the latest SDK versions. To pin specific versions, add the `DD_APM_INSTRUMENTATION_LIBRARIES` variable with comma-separated `language:major` pairs. Available versions are listed in the source repositories for each language: [Java][8] (`java`), [Node.js][9] (`js`), [Python][10] (`python`), [.NET][11] (`dotnet`), [Ruby][12] (`ruby`), [PHP][13] (`php`).

1. Restart your applications.

<div class="alert alert-info">SSI adds a small amount of startup time to instrumented applications. If this overhead is not acceptable for your use case, contact <a href="/help/">Datadog Support</a>.</div>

#### Generate the command from Datadog 

To get a command pre-filled with your API key and site, go to the [Install the Datadog Agent on Linux][15] page and turn on {{< ui >}}Application Performance Monitoring{{< /ui >}} under {{< ui >}}Core Observability{{< /ui >}}.

{{< img src="tracing/trace_collection/enable_apm.png" alt="Linux に Datadog Agent をインストールするためのアプリ内手順にある [Customize your Agent coverage](エージェントのカバレッジをカスタマイズ) セクション" style="width:100%;" >}}

{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
ドロップダウンから SDK バージョンを選択するには、{{< ui >}}Customize Library Versions{{< /ui >}}をクリックします。

{{< img src="tracing/trace_collection/customize_library_versions.png" alt="Linux に Datadog Agent をインストールするための手順にある [Customize library versions](ライブラリのバージョンをカスタマイズ) ドロップダウン" style="width:100%;" >}}
{{< /site-region >}}

次に、生成されたコマンドをコピーして実行します。

### 既存の Agent のインストール {#existing-agent-installation}

Datadog Agent が既にインストールされている場合は、Datadog からリモートで SSI を有効にします。各ホストでコマンドを実行する必要はありません。

1. Datadogで、[**APM > Instrument a Service**][21]に移動します。

1. {{< ui >}}How do you want to instrument these hosts?{{< /ui >}}で {{< ui >}}Deploy on existing hosts{{< /ui >}}を選択し、Datadog Agent を通じてリモートでサービスをインスツルメントします。

1. {{< ui >}}Which hosts should we instrument?{{< /ui >}}で、スコープフィルター ({{< ui >}}Environments{{< /ui >}}、{{< ui >}}Hostname{{< /ui >}}、{{< ui >}}APM enabled{{< /ui >}}) を使用してホストを絞り込みます。次に、{{< ui >}}Eligible for deployment{{< /ui >}}タブで、インスツルメントするホストの Agent を選択します。インスツルメントできないホストは{{< ui >}}Excluded from deployment{{< /ui >}}タブに表示されます。

1. {{< ui >}}Configure SDKs installation{{< /ui >}}で {{< ui >}}Yes{{< /ui >}}をクリックし、Datadog にトレーシング SDK を自動的にインストールさせます。最新版ではなく特定の SDK バージョンに固定するには、{{< ui >}}Customize library versions{{< /ui >}}を展開します。

1. {{< ui >}}Configure rollout strategy{{< /ui >}}で、一度にデプロイする Agent の割合を選択します。Datadogは、結果として生じるステージと推定所要時間を表示します。3 台の Agent で連続して失敗した場合、または失敗が全体の 10% に達した場合、デプロイは自動的に一時停止します。デプロイメントは後で再実行できます。

1. {{< ui >}}Review and apply APM instrumentation{{< /ui >}}で、{{< ui >}}Configuration Summary{{< /ui >}}を確認し（{{< ui >}}Summary{{< /ui >}}と{{< ui >}}YAML{{< /ui >}}を切り替えます）、{{< ui >}}Apply Instrumentation{{< /ui >}}をクリックします。

## インストールの確認{#verify-the-installation}

1. Agent が実行中であることを確認します: 

   ```shell
   sudo datadog-agent status
   ```

1. ホストで SSI インジェクションが有効になっていることを確認します: 

   ```shell
   cat /etc/ld.so.preload && ls /opt/datadog-packages/ | grep apm
   ```

   出力には、`/etc/ld.so.preload`内の APM インジェクターライブラリと、1 つ以上の `datadog-apm-*`パッケージが表示されます。

1. アプリケーションがトラフィックを受信した後、[APM Services](APM サービス) ページにサービスが表示されることを確認します。数分以内に表示されない場合は、[SSI トラブルシューティングガイド][19]に従ってください。

## 統合サービスタグの設定{#configure-unified-service-tags}

統合サービスタグ (USTs) は、トレース、メトリクス、ログ全体に一貫したタグを適用するため、オブザーバビリティデータの参照や関連付けが容易になります。[Linux サービス用の USTs を設定する方法][16]をご覧ください。

## SDK 依存の製品と機能の有効化 {#enable-sdk-dependent-products-and-features}

SSI が Datadog SDK をアプリケーションにロードし、分散トレーシングを有効にした後、SDK に依存する追加の製品を設定できます: 

{{< ssi-products >}}

次のいずれかのセットアップ方法を使用します: 

- **[`application_monitoring.yaml`で設定][18]**: 

  アプリケーションのコマンドラインを変更することなく、ホスト上のすべてのサービスで製品と機能を設定します。

- **[環境変数の設定][17]**: 

  アプリケーション設定で直接環境変数を設定して、製品を有効にします。

## 高度なオプション{#advanced-options}

### SDKバージョンの更新{#update-sdk-version}

SDKバージョンは、Agentインストールコマンドを実行した時点で固定されます。

SDKバージョンを更新するには:

1. Agentインストールコマンドを再実行します。このコマンドはAgentも最新バージョンに更新します。
1. アプリケーションを再起動します。

### インスツルメンテーションルールの定義 {#define-instrumentation-rules}

{{< site-region region="gov" >}}
<div class="alert alert-warning">インスツルメンテーションルールは、選択した <a href="/getting_started/site">Datadog site</a> ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

インスツルメンテーションルールを使用すると、Linux ホスト上で SSI が自動的にインスツルメントするプロセスを制御できます。各ルールはプロセス属性と照合され、一致するプロセスのインスツルメンテーションを許可またはブロックします。ルールをすべての対象ホストにデプロイすることも、適用範囲を 1 つ以上の [ホストグループ](#create-host-groups)に絞ることもできます。

インスツルメンテーションルールを表示および管理するには、{{< ui >}}APM{{< /ui >}} > {{< ui >}}Instrument a Service{{< /ui >}} > [{{< ui >}}Instrumentation Rules{{< /ui >}}][20]に移動します。

{{< img src="tracing/trace_collection/apm-instrumentation-rules-for-hosts.png" alt="[Hosts](ホスト) が選択された [APM Instrumentation Rules](APM インスツルメンテーションルール) ページ。[Default Behavior](デフォルトの動作)、[Hosts in Scope](対象ホスト)、[Deployment Status](デプロイステータス) のカードがインスツルメンテーションルールの一覧の上に表示されています。" style="width:100%;" >}}

#### インスツルメンテーションルールの前提条件 {#prerequisites-for-instrumentation-rules}

- **Agent**: 各ホストに v7.73 以降が必要です。SSI と [Remote Configuration][24] を有効にします。これらの要件を満たすホストがインスツルメンテーションルールの対象になります。
- **権限**: インスツルメンテーションルールとホストグループの作成・管理に必要な **APM Workload Selection Write** [権限][25]。

#### デフォルトの動作の設定 {#set-the-default-behavior}

デフォルトの動作は、どのインスツルメンテーションルールにも一致しない、対象ホスト上のプロセスに適用されます。また、ルールをまだ作成していない場合にも適用されます。

1. [Instrumentation Rules](インスツルメンテーションルール) ページで、{{< ui >}}Default Behavior{{< /ui >}}カードに移動し、{{< ui >}}Edit{{< /ui >}}をクリックします。
1. 次のいずれかのオプションを選択します。
   - {{< ui >}}Allow everything else{{< /ui >}}: ルールによってブロックされない限り、サポートされているアプリケーションはインスツルメントされます。
   - {{< ui >}}Block everything else{{< /ui >}}: ルールによって許可されない限り、アプリケーションはインスツルメントされません。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

#### ホストグループの作成 {#create-host-groups}

ホストグループは、インスツルメンテーションルールのターゲットにできる、再利用可能なホストの集合です。

ホストグループを作成するには: 

1. [Instrumentation Rules][20] ページで、{{< ui >}}Hosts in Scope{{< /ui >}} カードに移動し、{{< ui >}}Manage host groups{{< /ui >}} をクリックします。
1. {{< ui >}}New Host Group{{< /ui >}} をクリックし、グループの名前を入力します。
1. {{< ui >}}Add Hosts{{< /ui >}} をクリックし、追加するホストを検索して選択します。ホスト名、ファセット、またはホストタグで検索できます。

   <div class="alert alert-info">ホストグループは動的であるため、検索条件に一致する新しいホストは自動的にグループに追加されます。1 つのホストが複数のグループに属することはできますが、グループ内のすべてのホストは、Linux や Windows など、同じプラットフォームで実行されている必要があります。</div>

   {{< img src="tracing/trace_collection/instrumentation-rules-add-hosts.png" alt="[Add Hosts](ホストを追加) リストで 3 つのホストのうち 2 つが選択されている、新しいホストグループのフォーム" style="width:80%;" >}}

1. [{{< ui >}}Save Group{{< /ui >}}] をクリックします。

Datadog は {{< ui >}}All hosts{{< /ui >}} グループを自動的に維持します。これには、他のグループに属していない対象ホストがリストされるため、どのホストをグループ化する必要があるかを確認できます。ホストリストを編集することはできません。

ホストグループを削除すると、Datadog はそのグループのルールを削除し、次にエージェントがリモート構成をポーリングする際に、そのルールの適用を停止します。

ホストグループの順序を変更するには、グループリストでグループのハンドルをドラッグします。グループの順序は、[インスツルメンテーションルールがどのように評価されるか](#how-instrumentation-rules-are-evaluated)に影響します。

{{< img src="tracing/trace_collection/instrumentation-rules-host-groups.png" alt="「All hosts」グループの上に「Canary」グループが配置され、Canary グループのホストが表示されているホストグループページ" style="width:100%;" >}}

#### インスツルメンテーションルールを作成する{#create-instrumentation-rules}

**注**：Bits AI を使用して、自然言語でインスツルメンテーションルールを作成できます。[Create instrumentation rule](インスツルメンテーションルールを作成) ウィンドウで、[{{< ui >}}Generate with Bits{{< /ui >}}] をクリックし、インスツルメントするプロセスを記述します。Bits AI が対応するルールを生成します。

インスツルメンテーションルールを作成するには

1. [Instrumentation Rules][20](インスツルメンテーションルール) ページで、[{{< ui >}}New Rule{{< /ui >}}] をクリックします。または、[Host Groups](ホストグループ) ページでグループを選択し、[{{< ui >}}Rules{{< /ui >}}] タブを開いて [{{< ui >}}Create a new rule{{< /ui >}}] をクリックします。
1. 1 つ以上の条件を定義し、[{{< ui >}}Block Instrumentation{{< /ui >}}] または [{{< ui >}}Allow Instrumentation{{< /ui >}}] を選択します。[ルール条件の定義](#define-rule-conditions)セクションを参照してください。

   {{< img src="tracing/trace_collection/instrumentation-rules-create-rule.png" alt="[Create instrumentation rule] ウィンドウ。条件として [Language](言語) が [Python] に等しく、アクションとして [Allow Instrumentation](インスツルメンテーションを許可) が選択され、[Rule Impact Preview](ルールの影響のプレビュー) パネルが表示されています。" style="width:100%;" >}}

1. [{{< ui >}}Set host targeting{{< /ui >}}] で、[{{< ui >}}All eligible hosts{{< /ui >}}] または [{{< ui >}}Select host groups{{< /ui >}}] を選択します。

   複数のグループを選択した場合、それらのグループは単一のルールを共有し、後でそのルールを編集すると、選択したすべてのグループでルールが更新されます。

   {{< img src="tracing/trace_collection/instrumentation-rules-host-targeting.png" alt="[Set host targeting](対象ホストの設定) ステップで、[Select host groups](ホストグループを選択) が選択され、Test という名前のホストグループが選択されています。" style="width:80%;" >}}

1. ルールに名前を付け、[{{< ui >}}Next{{< /ui >}}] をクリックします。
1. ルールを確認します。Datadog は、対象となる各グループのルールリストの末尾に新しいルールを追加します。必要に応じて、[{{< ui >}}Set evaluation order{{< /ui >}}] でルールをドラッグし、各グループ内での順序を変更します。[インスツルメンテーションルールの評価方法](#how-instrumentation-rules-are-evaluated)セクションを参照してください。

   {{< img src="tracing/trace_collection/instrumentation-rules-review-order.png" alt="ルールの概要と Test ホストグループ内でのルールの評価順序を示すルール確認ステップ" style="width:100%;" >}}

1. [{{< ui >}}Create Rule{{< /ui >}}] をクリックします。

Datadog は、Remote Configuration を介して 50 秒以内に対象ホストへルールをデプロイします。ルールのデプロイ後、変更を有効にするため、影響を受けるサービスを再起動します。[Instrumentation Rules][20] ページの [{{< ui >}}Deployment Status{{< /ui >}}] カードには、現在のルールを受信した対象ホストの数が表示されます。

Remote Configuration が有効になっていないホストなどで手動でルールを適用するには、ルールリストの上にある [{{< ui >}}Export{{< /ui >}}] をクリックして設定ファイルをエクスポートし、ホストに適用します。

#### インスツルメンテーションルールの評価方法 {#how-instrumentation-rules-are-evaluated}

各プロセスについて、Datadog は以下の順序でインスツルメンテーションルールを評価し、最初に一致したルールを適用します。

1. プロセスのホストが属するグループのルール。グループの順序に従い、上から下へ評価されます。各グループ内で、ルールは [{{< ui >}}Set evaluation order{{< /ui >}}] で設定された順序で評価されます。
1. {{< ui >}}All eligible hosts{{< /ui >}} を対象とするルール。これらのルールは、ホストグループ内のホストを含む、すべての対象ホストに適用されます。

一致するルールがない場合は、[デフォルトの動作](#set-the-default-behavior)が適用されます。

#### ルール条件の定義 {#define-rule-conditions}

各ルールは 1 つ以上の条件で構成されます。ルールが適用されるには、プロセスがルールのすべての条件に一致する必要があります。条件には以下の要素が含まれます。
- {{< ui >}}Attribute{{< /ui >}}: ルールが評価するプロセスプロパティ。
- {{< ui >}}Operator{{< /ui >}}: 比較ロジック (`equals`、`not equals`、`prefix`、または `contains`)。
- {{< ui >}}Value{{< /ui >}}: プロセス名やコマンドラインフラグなど、一致させるテキストまたはパターン。

サポートされている属性は以下の通りです。
| 属性 | 説明 | 例 |
| --------- | ----------- | ------- |
| オペレーティングシステム | ホストの OS(オペレーティングシステム)。| `linux` |
| 実行可能ファイル | プロセスの実行可能ファイル名。| `python3.11` |
| 実行可能ファイルのフルパス | 実行可能ファイルのフルパス。| `/usr/bin/python3.11` |
| 引数 | プロセスの起動に使用されるコマンドライン引数。| `--env=production` |
| 作業ディレクトリ | プロセスの作業ディレクトリ。| `/app` |
| 言語 | プロセスに対して検出されたプログラミング言語。| `python` |
| エントリポイントファイル | アプリケーションの起動に使用される特定のファイル。 | `app.py`、`server.js` |

#### 使用例{#example-use-cases}

インスツルメンテーションルールの適用方法を示す以下の例を確認します。

{{% collapse-content title="例 1: 特定のプロセスを除くすべてのプロセスをインスツルメント" level="h5" %}}

デフォルトですべてのプロセスをインスツルメントします。分析用の cron ジョブや Java バッチプロセッサなど、有益な情報をもたらさずノイズだけを増やすサービスを除外するためのブロックルールを追加します。

1. デフォルトの動作を [{{< ui >}}Allow everything else{{< /ui >}}] に設定します。
1. それぞれ [{{< ui >}}All eligible hosts{{< /ui >}}] を対象とする以下のルールを作成します。

   | ルール名| 条件| アクション|
   | --------- | --------- | ------ |
   | 分析用の cron ジョブを除外 | <code>Working Directory</code> <code>contains</code> <code>analytics-service</code> | [Block Instrumentation](インスツルメンテーションをブロック) |
   | バッチサービスを除外| <code>Entry Point File</code> <code>contains</code> <code>batch-processor.jar</code> | [Block Instrumentation] |

{{% /collapse-content %}}

{{% collapse-content title="例 2: 特定のプロセスのみをインスツルメント" level="h5" %}}

デフォルトですべてのインスツルメンテーションをブロックします。許可ルールを追加して、特定のプロセスを APM(Application Performance Monitoring) の対象にします。

例えば、チェックアウトサービスとカスタマーポータルのみを計測する場合：

1. デフォルトの動作を{{< ui >}}Block everything else{{< /ui >}}に設定します。
1. それぞれ{{< ui >}}All eligible hosts{{< /ui >}}を対象とする以下のルールを作成します。

   | ルール名| 条件| アクション|
   | --------- | --------- | ------ |
   | チェックアウトサービス| <code>Working Directory</code> <code>equals</code> <code>/srv/checkout</code> | 計測を許可|
   | カスタマーポータル| <code>Working Directory</code> <code>equals</code> <code>/srv/customer-portal</code> | 計測を許可|

{{% /collapse-content %}}

{{% collapse-content title="例 3: ホストグループを使用してインスツルメンテーションを段階的に展開" level="h5" %}}

デフォルトですべてのインスツルメンテーションをブロックし、少数のカナリアホストでのみ許可します。結果を検証した後、グループにホストを追加するか、すべての対象ホストを対象とするようにルールを変更します。

1. デフォルトの動作を [{{< ui >}}Block everything else{{< /ui >}}] に設定します。
1. 次の名前のホストグループを作成し、 <code>canary</code> 最初にインスツルメントするホストを追加します。
1. 以下の設定でルールを作成します:

   | 設定 | 値 |
   | ------- | ----- |
   | 条件 | <code>Language</code> <code>equals</code> <code>python</code> |
   | アクション | [Allow Instrumentation] |
   | ホストのターゲット設定 | ホストグループの選択:<code>canary</code> |

Python アプリケーションのうち、 <code>canary</code> グループ内のホスト上にあるもののみが計測されます。その他のアプリケーションはすべて計測されません。

{{% /collapse-content %}}

## Agent からの Single Step APM インストルメンテーションの削除 {#remove-single-step-apm-instrumentation-from-your-agent}

インフラストラクチャ上のすべてのサービスのトレース生成を停止するには: 

1. 実行: 
   ```shell
   dd-host-install --uninstall
   ```
2. ホストまたは VM 上のサービスを再起動します。

## トラブルシューティング {#troubleshooting}

SSI (Single Step Instrumentation) で APM (アプリケーションパフォーマンスモニタリング) を有効にする際に問題が発生した場合は、[SSI のトラブルシューティングガイド][19]を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: https://github.com/DataDog/dd-trace-java/releases
[9]: https://github.com/DataDog/dd-trace-js/releases
[10]: https://github.com/DataDog/dd-trace-py/releases
[11]: https://github.com/DataDog/dd-trace-dotnet/releases
[12]: https://github.com/DataDog/dd-trace-rb/releases
[13]: https://github.com/DataDog/dd-trace-php/releases
[14]: /ja/tracing/glossary/#instrumentation
[15]: https://app.datadoghq.com/fleet/install-agent/latest?platform=linux
[16]: /ja/getting_started/tagging/unified_service_tagging/?tab=kubernetes#non-containerized-environment
[17]: /ja/tracing/trace_collection/library_config/
[18]: /ja/tracing/trace_collection/library_config/application_monitoring_yaml/
[19]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/troubleshooting
[20]: https://app.datadoghq.com/apm/service-setup/workload-selection
[21]: https://app.datadoghq.com/apm/instrumentation
[22]: https://app.datadoghq.com/organization-settings/api-keys
[23]: https://app.datadoghq.com/apm/services
[24]: /ja/remote_configuration/
[25]: /ja/account_management/rbac/permissions/