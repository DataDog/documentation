---
aliases:
- /ja/continuous_integration/setup_pipelines/jenkins
- /ja/continuous_integration/pipelines/jenkins/
further_reading:
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: パイプラインの実行結果とパフォーマンスを調査する
- link: /continuous_integration/pipelines/custom_commands/
  tag: ドキュメント
  text: 個々のコマンドをトレースしてパイプラインの可視性を高める
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI Visibility のトラブルシューティング
title: Jenkins の CI Visibility のセットアップ
---
## 概要 {#overview}

[Jenkins][19] は、継続的インテグレーションおよびデリバリー機能を備えた自動化サーバーです。プラグインアーキテクチャにより、Jenkins はあらゆる CI/CD のニーズに合わせてカスタマイズでき、プロジェクトの開発、テスト、デプロイのあらゆる側面を自動化します。

Jenkins の CI Visibility を設定して、パイプライン実行のさまざまな段階でデータを収集し、パフォーマンスのボトルネックを特定し、運用上の課題を解決し、デプロイプロセスを改善します。

### 互換性 {#compatibility}

| パイプラインの可視性 | プラットフォーム | 定義                                                                                               |
|---|---|----------------------------------------------------------------------------------------------------------|
| [手動ステップ][20] | 手動ステップ | 手動でトリガーされたパイプラインを表示します。                                                                      |
| [キュー時間][21] | キュー時間 | パイプラインジョブが処理を開始するまでキューで待機する時間を確認します。                               |
| ログの関連付け | ログの関連付け | パイプラインスパンとログを関連付けます。[ログストレージ][10] が必要です。                                  |
| インフラストラクチャメトリクスの相関関係 | インフラストラクチャメトリクスの相関関係 | ジョブを Jenkins ワーカーの [インフラストラクチャホストメトリクス][11] と関連付けます。                                |
| [カスタムスパン][26] | カスタムスパン | パイプラインのカスタムスパンを設定します。                                                              |
| 事前定義済みのカスタムタグ | 事前定義済みのカスタムタグ | 生成されたすべてのパイプライン、ステージ、ジョブスパンに [カスタムタグ][12] を設定します。                                 |
| [カスタムタグ][22] [および実行時のメジャー][23] | 実行時のカスタムタグとメジャー | 実行時に [カスタムタグとメジャー][12] を設定します。                                                    |
| [パラメータ][24] | パラメータ | パイプラインがトリガーされたときにカスタムパラメータ (デフォルトのブランチ名や Git 情報など) を設定します。|
| [パイプラインの失敗理由][25] | パイプラインの失敗理由 | エラーメッセージからパイプラインの失敗理由を特定します。                                                  |
| [実行中のパイプライン][32] | 実行中のパイプライン | 実行中のパイプライン実行を表示します。Jenkins プラグインのバージョン >= 8.0.0 が必要です。                      |
| [クリティカルパス上の CI ジョブをフィルタリング][33] | クリティカルパス上の CI ジョブをフィルタリング | クリティカルパス上のジョブでフィルタリングします。|
| [実行時間][34] | 実行時間  | パイプラインがジョブを実行している時間を表示します。|

以下の Jenkins バージョンがサポートされています。

- Jenkins >= 2.346.1

この統合は、エージェントレスインストールとエージェントベースインストールの両方をサポートしています。
インフラストラクチャメトリクスとの関連付けには、Datadog Agent のインストールが必要です。

### 用語 {#terminology}

この表は、Datadog CI Visibility と Jenkins の概念の対応を示しています。

| Datadog  | Jenkins  |
|----------|----------|
| パイプライン | パイプライン |
| ステージ    | ステージ    |
| ジョブ      | ステップ     |

## Datadog Agent のインストール {#install-the-datadog-agent}

インフラストラクチャメトリクスとの関連付けが不要な場合は、このステップをスキップします。

[Agent インストール手順][14] に従って、Jenkins コントローラーノードおよびワーカーノードに Datadog Agent をインストールします。

Jenkins コントローラーと Datadog Agent が Kubernetes クラスターにデプロイされている場合、Datadog は、Jenkins コントローラーポッド内の `DD_AGENT_HOST` 環境変数を自動的に設定してローカルの Datadog Agent と通信できるようにする [Admission Controller][2] の使用を推奨します。

Jenkins ジョブのログを Datadog にレポートする場合は、TCP 経由のカスタムログ収集が Datadog Agent で [有効化および構成][29] されていることを確認してください。

Datadog Agent がコンテナ内で実行されている場合は、`DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true` 環境変数を追加し、Jenkins コントローラーから以下のポートにアクセスできることを確認してください。
- [DogStadsD][30] ポート、デフォルトは `8125/udp`
- [APM トレースポート][31]、デフォルトは `8126/tcp`
- [ログ収集ポート][29]、デフォルトは `10518/tcp`

<div class="alert alert-info">UNIX ドメインソケット経由での CI Visibility トレースの送信はサポートされていません。</div>

## Datadog Jenkins プラグインのインストール {#install-the-datadog-jenkins-plugin}

<div class="alert alert-info">Datadog にデータを送信する際にエージェントレスモードとエージェントベースモードのどちらを使用する場合でも、プラグインの使用が <strong>必須</strong> です。</div>

[Datadog Jenkins プラグイン][3] v3.1.0 以降をインストールして有効にします: 

1. Jenkins インスタンスの Web インターフェースで、[{{< ui >}}Manage Jenkins{{< /ui >}}] > [{{< ui >}}Manage Plugins{{< /ui >}}] に移動します。
2. [Update Center][4] の [{{< ui >}}Available{{< /ui >}}] タブで、{{< ui >}}Datadog Plugin{{< /ui >}} を検索します。
3. プラグインの横にあるチェックボックスをオンにし、画面下部にある2つのインストールボタンのいずれかを使用してインストールします。
4. プラグインがインストールされていることを確認するには、[{{< ui >}}Installed{{< /ui >}}] タブで {{< ui >}}Datadog Plugin{{< /ui >}} を検索します。

## Datadog Jenkins プラグインの設定 {#configure-the-datadog-jenkins-plugin}

Datadog Jenkins プラグインを設定する方法はいくつかあります。

### Jenkins 設定 UI での設定 {#configure-with-the-jenkins-configuration-ui}

#### Datadog Agent 経由でのレポート (推奨) {#report-through-the-datadog-agent-recommended}

1. Jenkins インスタンスの Web インターフェースで、[{{< ui >}}Manage Jenkins{{< /ui >}}] > [{{< ui >}}Configure System{{< /ui >}}] に移動します。
2. 設定画面を下にスクロールして、[{{< ui >}}Datadog Plugin{{< /ui >}}] セクションに移動します。
3. [{{< ui >}}Use the Datadog Agent to report to Datadog{{< /ui >}}] モードを選択します。
4. {{< ui >}}Agent{{< /ui >}} ホストを設定します。
5. CI Visibility を設定します: 
   1. デフォルトポート `8126` を使用していない場合は、{{< ui >}}Traces Collection Port{{< /ui >}} を設定します。
   2. [{{< ui >}}Test traces connection{{< /ui >}}] ボタンをクリックして、設定が有効であることを確認します。
   3. [{{< ui >}}Enable CI Visibility{{< /ui >}}] チェックボックスをオンにします。
   4. (任意) CI インスタンス名を設定します。
6. (任意) ログ収集を設定します: 
   1. Datadog Agent で設定したとおりに {{< ui >}}Log Collection{{< /ui >}} ポートを設定します。
   2. [{{< ui >}}Test logs connection{{< /ui >}}] ボタンをクリックして、設定が有効であることを確認します。
   3. [{{< ui >}}Enable Log Collection{{< /ui >}}] チェックボックスをオンにします。
7. (任意) Datadog UI へのアクセスに使用するホスト名 (例: `app.datadoghq.com`) を [{{< ui >}}Datadog App hostname{{< /ui >}}] フィールドに入力します。
8. 設定を保存します。

{{< img src="ci/ci-jenkins-plugin-config-agentful-app-hostname.png" alt="Jenkins 用 Datadog プラグインの設定" style="width:100%;">}}

#### エージェントレス (API キーを使用) {#agentless-using-an-api-key}

このオプションを使用すると、Datadog Agent を使用せずに、Jenkins プラグインから Datadog へ直接レポートを送信できます。API キーが必要です。

1. Jenkins インスタンスの Web インターフェースで、[{{< ui >}}Manage Jenkins{{< /ui >}}] > [{{< ui >}}Configure System{{< /ui >}}] に移動します。
2. 設定画面を下にスクロールして、[{{< ui >}}Datadog Plugin{{< /ui >}}] セクションに移動します。
3. [{{< ui >}}Use Datadog site and API key to report to Datadog{{< /ui >}}] モードを選択します。
4. [{{< ui >}}Pick a site{{< /ui >}}] ドロップダウンで、[Datadog サイト][1] を選択します。
5. 有効な {{< ui >}}Datadog API Key{{< /ui >}} を入力します(または {{< ui >}}Select from credentials{{< /ui >}} オプションを使用します)。
6. [{{< ui >}}Test Key{{< /ui >}}] ボタンをクリックして、API キーが有効であることを確認します。
7. CI 可視性の設定: 
   1. [{{< ui >}}Enable CI Visibility{{< /ui >}}] チェックボックスをオンにします。
   2. (オプション) CI インスタンス名を設定します。
8. (オプション) ログ収集の設定: 
   1. [{{< ui >}}Enable Log Collection{{< /ui >}}] チェックボックスをオンにします。
9. (オプション) Datadog UI へのアクセスに使用するホスト名(例: `app.datadoghq.com`)を [{{< ui >}}Datadog App hostname{{< /ui >}}] フィールドに入力します。
10. 設定を保存します。

{{< img src="ci/ci-jenkins-plugin-config-agentless-app-hostname.png" alt="Jenkins 用 Datadog プラグインの設定" style="width:100%;">}}

[1]: /ja/getting_started/site/#access-the-datadog-site

### Configuration-as-Code を使用する{#use-configuration-as-code}

#### Datadog Agent 経由でレポートする(推奨){#report-through-the-datadog-agent-recommended-1}

Jenkins インスタンスで Jenkins [`configuration-as-code`][1] プラグインを使用している場合: 

1. `datadogGlobalConfiguration` のエントリを追加して、設定 YAML を作成または変更します。

```yaml
unclassified:
  datadogGlobalConfiguration:
    datadogClientConfiguration:
      # Select the `Datadog Agent` mode
      datadogAgentConfiguration:
        # Configure Datadog Agent host
        agentHost: '<your-agent-host>'
        # Configure Datadog Agent port
        agentPort: 8125
        # (Optional) Configure logs collection port as configured in your Datadog Agent
        agentLogCollectionPort: 10518
        # Configure traces collection port
        agentTraceCollectionPort: 8126
    # Enable CI Visibility flag
    enableCiVisibility: true
    # (Optional) Configure your CI Instance name
    ciInstanceName: 'jenkins'
    # (Optional) Configure the name of the host that you use to access Datadog UI
    datadogAppHostname: 'app.datadoghq.com'
    # (Optional) Enable Logs Storage
    collectBuildLogs: true
```

2. Jenkins インスタンスの Web インターフェースで、[{{< ui >}}Manage Jenkins{{< /ui >}}] > [{{< ui >}}Configuration as Code{{< /ui >}}] に移動します。
3. 設定を適用またはリロードします。
4. [{{< ui >}}View Configuration{{< /ui >}}] ボタンを使用して設定を確認します。

[1]: https://github.com/jenkinsci/configuration-as-code-plugin/blob/master/README.md

#### エージェントレス(API キーを使用){#agentless-using-an-api-key-1}

Jenkins インスタンスで Jenkins [`configuration-as-code`][1] プラグインを使用している場合: 

1. `datadogGlobalConfiguration` のエントリを追加して、設定 YAML を作成または変更します: 

```yaml
unclassified:
  datadogGlobalConfiguration:
    datadogClientConfiguration:
      # Select the `Agentless` mode (using API key).
      datadogApiConfiguration:
        intake:
          datadogIntakeSite:
            # Configure your Datadog site
            site: '{{< region-param key=jenkins_site_name >}}'
        apiKey:
          datadogCredentialsApiKey:
            # Configure ID of Jenkins credentials that store your API key
            credentialsId: 'my-api-key-credentials-id'
    # Enable CI Visibility flag
    enableCiVisibility: true
    # (Optional) Configure your CI Instance name
    ciInstanceName: 'jenkins'
    # (Optional) Configure the name of the host that you use to access Datadog UI
    datadogAppHostname: '{{< region-param key=dd_full_site >}}'
    # (Optional) Enable Logs Storage
    collectBuildLogs: true
```

2. Jenkins インスタンスの Web インターフェースで、[{{< ui >}}Manage Jenkins{{< /ui >}}] > [{{< ui >}}Configuration as Code{{< /ui >}}] に移動します。
3. 設定を適用またはリロードします。
4. [{{< ui >}}View Configuration{{< /ui >}}] ボタンを使用して設定を確認します。

[1]: https://github.com/jenkinsci/configuration-as-code-plugin/blob/master/README.md

### Groovy で設定する{#configure-with-groovy}

#### Datadog Agent 経由でレポートする(推奨){#report-through-the-datadog-agent-recommended-2}

1. Jenkins インスタンスの Web インターフェースで、[{{< ui >}}Manage Jenkins{{< /ui >}}] > [{{< ui >}}Script Console{{< /ui >}}] に移動します。
2. 設定スクリプトを実行します: 

```groovy
import jenkins.model.Jenkins
import org.datadog.jenkins.plugins.datadog.DatadogGlobalConfiguration
import org.datadog.jenkins.plugins.datadog.configuration.DatadogAgentConfiguration

def jenkins = Jenkins.getInstance()
def datadog = jenkins.getDescriptorByType(DatadogGlobalConfiguration)

def agentHost = 'localhost' // Configure your Datadog Agent host
def agentPort = 8125
def agentLogCollectionPort = 10518 // (Optional) Configure logs collection port as configured in your Datadog Agent
def agentTraceCollectionPort = 8126 // Configure traces collection port
datadog.datadogClientConfiguration = new DatadogAgentConfiguration(agentHost, agentPort, agentLogCollectionPort, agentTraceCollectionPort)

datadog.datadogAppHostname = 'app.datadoghq.com' // the name of the host that you use to access Datadog UI
datadog.enableCiVisibility = true
datadog.collectBuildLogs = true // (Optional) Enable Logs Storage

datadog.ciInstanceName = 'jenkins' // (Optional) Set your CI Instance name

// Save config
datadog.save()
```

#### エージェントレス(API キーを使用){#agentless-using-an-api-key-2}

1. Jenkins インスタンスの Web インターフェースで、[{{< ui >}}Manage Jenkins{{< /ui >}}] > [{{< ui >}}Script Console{{< /ui >}}] に移動します。
2. 設定スクリプトを実行します: 

```groovy
import hudson.util.Secret
import jenkins.model.Jenkins
import org.datadog.jenkins.plugins.datadog.DatadogGlobalConfiguration
import org.datadog.jenkins.plugins.datadog.configuration.DatadogApiConfiguration
import org.datadog.jenkins.plugins.datadog.configuration.api.intake.DatadogIntakeSite
import org.datadog.jenkins.plugins.datadog.configuration.api.intake.DatadogSite
import org.datadog.jenkins.plugins.datadog.configuration.api.key.DatadogTextApiKey

def jenkins = Jenkins.getInstance()
def datadog = jenkins.getDescriptorByType(DatadogGlobalConfiguration)

def site = new DatadogIntakeSite(DatadogSite.{{< region-param key=jenkins_site_name >}}) // Pick your Datadog site
def apiKey = new DatadogTextApiKey(Secret.fromString('<YOUR_API_KEY>')) // or `new DatadogCredentialsApiKey('<YOUR_CREDENTIALS_ID>')`
datadog.datadogClientConfiguration = new DatadogApiConfiguration(site, apiKey)

datadog.datadogAppHostname = '{{< region-param key=dd_full_site >}}' // the name of the host that you use to access Datadog UI
datadog.enableCiVisibility = true
datadog.collectBuildLogs = true // (Optional) Enable Logs Storage

datadog.ciInstanceName = 'jenkins' // (Optional) Set your CI Instance name

// Save config
datadog.save()
```

### 環境変数を使用する{#use-environment-variables}

#### Datadog Agent 経由でレポートする(推奨){#report-through-the-datadog-agent-recommended-3}

1. Jenkins インスタンスが稼働しているマシンで、以下の環境変数を設定します: 

```bash
# Select the Datadog Agent mode
DATADOG_JENKINS_PLUGIN_REPORT_WITH=DSD

# Configure the Agent host
DATADOG_JENKINS_PLUGIN_TARGET_HOST=your-agent-host

# Configure the Traces Collection port (default 8126)
DATADOG_JENKINS_PLUGIN_TARGET_TRACE_COLLECTION_PORT=8126

# Enable CI Visibility
DATADOG_JENKINS_PLUGIN_ENABLE_CI_VISIBILITY=true

# (Optional) Configure your CI Instance name
DATADOG_JENKINS_PLUGIN_CI_VISIBILITY_CI_INSTANCE_NAME=jenkins

# (Optional) Configure Log Collection port as configured in your Datadog Agent
DATADOG_JENKINS_PLUGIN_TARGET_LOG_COLLECTION_PORT=10518

# (Optional) Enable Logs Storage
DATADOG_JENKINS_PLUGIN_COLLECT_BUILD_LOGS=true

# (Optional) Configure the name of the host that you use to access Datadog UI
DATADOG_JENKINS_PLUGIN_DATADOG_APP_HOSTNAME=app.datadoghq.com
```

2. Jenkins インスタンスを再起動します。

#### エージェントレス(API キーを使用){#agentless-using-an-api-key-3}

1. Jenkins インスタンスが稼働しているマシンで、以下の環境変数を設定します: 

```bash
# Select the Datadog Agent mode
DATADOG_JENKINS_PLUGIN_REPORT_WITH=HTTP

# Configure your Datadog site
DATADOG_JENKINS_PLUGIN_DATADOG_SITE={{< region-param key=jenkins_site_name >}}

# Configure your API key
DATADOG_JENKINS_PLUGIN_TARGET_API_KEY=your-api-key

# Enable CI Visibility
DATADOG_JENKINS_PLUGIN_ENABLE_CI_VISIBILITY=true

# (Optional) Configure your CI Instance name
DATADOG_JENKINS_PLUGIN_CI_VISIBILITY_CI_INSTANCE_NAME=jenkins

# (Optional) Enable Logs Storage
DATADOG_JENKINS_PLUGIN_COLLECT_BUILD_LOGS=true

# (Optional) Configure the name of the host that you use to access Datadog UI
DATADOG_JENKINS_PLUGIN_DATADOG_APP_HOSTNAME={{< region-param key=dd_full_site >}}
```

2. Jenkins インスタンスを再起動します。

## ログストレージ{#logs-storage}

ログストレージは、Jenkins プラグインの設定時にオプションで有効にできます(前のセクションの `DATADOG_JENKINS_PLUGIN_COLLECT_BUILD_LOGS` を参照します)。
エージェントレスとエージェントベースの両方のオプションがサポートされています。

ログストレージは、CI Visibility とは別に課金されます。

ログの保持、除外、およびインデックスは、[Log Management][27] で設定します。Jenkins ジョブのログは、`source:jenkins` タグで識別できます。

## インフラストラクチャメトリクスの相関付け{#correlate-infrastructure-metrics}

Jenkins ワーカーを使用している場合は、パイプラインをそれらを実行しているインフラストラクチャと関連付けることができます。この機能を使用するには: 

1. すべての Jenkins ワーカーに [Datadog Agent][1] をインストールします。
2. すべての Jenkins ワーカーで、ワーカーのホスト名を値とする `DD_CI_HOSTNAME` という新しい環境変数を設定し、エクスポートします。
  * これは、Datadog Agent がそのワーカーのインフラストラクチャメトリクスで報告しているホスト名と同じである必要があります。
  * 固定値や他の環境変数を有効な値として使用できます。

```bash
export DD_CI_HOSTNAME=my-hostname
```

Kubernetes を使用して Jenkins インスタンスを管理している場合は、`DD_CI_HOSTNAME` 環境変数を [Jenkins ジョブを実行するポッド][9] に追加します。この環境変数の値は、Datadog Agent のデーモンセットがインフラストラクチャメトリクスを報告する際に使用する値によって異なります。

これは Jenkins ワーカーに対してのみ必要です。Jenkins コントローラーの場合、インフラストラクチャメトリクスの相関付けに追加の操作は必要ありません。

**注**: インフラストラクチャメトリクスの相関付けは、Jenkins プラグイン v5.0.0 以降でサポートされています。

## Test Optimization を有効にする{#enable-test-optimization}

これは、[Test Optimization][16] を使用してテストデータを収集できるようにするオプションの手順です。

使用しているテストフレームワークがサポートされていることを確認するには、お使いの言語の [Test Optimization ドキュメント][17] を参照します。

Jenkins ジョブまたはパイプライン内で Test Optimization を有効にするには、いくつかの方法があります: 
1. Jenkins 設定 UI の使用
2. パイプラインスクリプト内への `datadog` ステップの追加
3. SDK の手動設定

テストを実行するために Docker コンテナを起動するパイプラインの場合、SDK は手動でのみ設定できます。

### Jenkins 設定 UI で有効にする{#enable-with-the-jenkins-configuration-ui}

UI ベースの Test Optimization 設定は、Datadog Jenkins プラグイン v5.6.0 以降で利用可能です。

このオプションは、`Jenkinsfile` で完全に設定されているパイプライン(例: Multibranch パイプラインや Organization Folder からのパイプライン)には適していません。
これらのパイプラインでは、`datadog` ステップ(次のセクションで説明)を使用した宣言的設定を使用します。

UIを通じてTest Optimizationを有効にするには、以下の手順を実行します。
1. Jenkins インスタンスの Web インターフェースで、計測するジョブまたはパイプラインに移動し、[{{< ui >}}Configure{{< /ui >}}] オプションを選択します。
2. [{{< ui >}}General{{< /ui >}}] 設定セクションで、[{{< ui >}}Enable Datadog Test Optimization{{< /ui >}}] チェックボックスをオンにします。
3. テスト対象のサービスまたはライブラリの名前を [{{< ui >}}Service Name{{< /ui >}}] 入力欄に入力します。自分にとって適切な値を自由に選択できます。
4. テストのインストルメンテーションを有効にする言語を選択します。一部の言語では、UI を通じた設定がサポートされていません。これらの言語で Test Optimization を設定するには、手動の[設定手順][18]に従います。
5. 必要に応じて、[追加の設定][18] を指定します。
6. [{{< ui >}}Save{{< /ui >}}] をクリックします。

{{< img src="ci/ci-jenkins-plugin-tests-config-2.png" alt="Jenkins 向けの Datadog Test Optimization 設定" style="width:100%;">}}

### `datadog` パイプラインステップで有効にする{#enable-with-the-datadog-pipeline-step}

この設定オプションは、Datadog Jenkins プラグイン v5.6.2 以降で利用可能です。

宣言的パイプラインでは、次のようにトップレベルの `options` ブロックにステップを追加します: 

```groovy
pipeline {
    agent any
    options {
        datadog(testOptimization: [
            enabled: true,
            serviceName: "my-service", // the name of service or library being tested
            languages: ["JAVA"], // languages that should be instrumented (available options are "JAVA", "JAVASCRIPT", "PYTHON", "DOTNET", "RUBY")
            additionalVariables: ["my-var": "value"]  // additional tracer configuration settings (optional)
        ])
    }
    stages {
        stage('Example') {
            steps {
                echo "Hello world."
            }
        }
    }
}
```

スクリプト形式のパイプラインでは、次のように関連するセクションを `datadog` ステップで囲みます: 

```groovy
datadog(testOptimization: [ enabled: true, serviceName: "my-service", languages: ["JAVASCRIPT"], additionalVariables: [:] ]) {
  node {
    stage('Example') {
      echo "Hello world."
    }
  }
}
```

`collectLogs` や `tags` などの他の `datadog` 設定は、`testOptimization` ブロックと併せて追加できます。

### 手動のトレーサー設定で有効にする{#enable-with-manual-tracer-configuration}

使用する言語に固有の手動 Test Optimization [設定手順][17]に従います。

## Git 情報を伝播する {#propagate-git-information}

Datadog Jenkins プラグインの一部の機能が正しく動作するには、Jenkins ビルドに関連付けられた Git 情報が必要です。

ビルドに最低限必要な Git 情報は、リポジトリ URL、ブランチ、コミット SHA、コミット作成者のメールアドレスです。
この情報は、プラグインによって自動的に特定するか、SCM から伝播するか、環境変数を使用して手動で指定するか、これらの方法を組み合わせることで取得できます。

**注記:** パイプラインで複数のリポジトリをチェックアウトする場合、パイプラインの後半でチェックアウトされるリポジトリの Git 情報が優先されます。

### SCM から Git 情報を伝播する {#propagate-git-information-from-scm}

Jenkins プラグインは、ビルドやパイプラインに関連付けられた Git 情報を自動的に検出できます。
ただし、Jenkins のバージョンやパイプラインの詳細によっては、Git データを自動検出できない場合があります。

この場合、`checkout` または `git` ステップを実行した後に `.each {k,v -> env.setProperty(k, v)}` 関数を使用すると、プラグインで Git 情報を使用できるようになります。例:

#### 宣言的パイプラインの使用 {#using-declarative-pipelines}

宣言的パイプラインを使用してパイプラインを構成している場合は、次のように `script` ブロックを使用して Git 情報を伝播させます。

`checkout` ステップを使用する場合:

```groovy
pipeline {
  stages {
    stage('Checkout') {
        script {
          checkout(...).each {k,v -> env.setProperty(k,v)}
        }
    }
    ...
  }
}
```

`git` ステップを使用する場合:

```groovy
pipeline {
  stages {
    stage('Checkout') {
      script {
        git(...).each {k,v -> env.setProperty(k,v)}
      }
    }
    ...
  }
}
```

#### スクリプトパイプラインの使用 {#using-scripted-pipelines}

スクリプトパイプラインを使用してパイプラインを構成している場合は、Git 情報を環境変数に直接伝播させることができます。

`checkout` ステップを使用する場合:

```groovy
node {
  stage('Checkout') {
    checkout(...).each {k,v -> env.setProperty(k,v)}
  }
  ...
}
```

`git` ステップを使用する場合:

```groovy
node {
  stage('Checkout') {
    git(...).each {k,v -> env.setProperty(k,v)}
  }
  ...
}
```


### Git 情報を手動で設定する {#set-git-information-manually}

プラグインが Git 情報を自動的に検出できず、SCM 経由で Git データを伝播させることもできない場合、
必要な Git 情報を手動で設定できます。

その場合は、以下の環境変数を設定します。

**注記:**これらの変数はオプションですが、設定されている場合は、他の Jenkins プラグインによって設定された Git 情報よりも優先されます。

`DD_GIT_REPOSITORY_URL`(任意)
: サービスのリポジトリ URL。<br/>
**例**: `https://github.com/my-org/my-repo.git`

`DD_GIT_BRANCH` (任意)
: ブランチ名。<br/>
**例**: `main`

`DD_GIT_TAG` (任意)
: コミットのタグ(存在する場合)。<br/>
**例**: `0.1.0`

`DD_GIT_COMMIT_SHA` (任意)
: 40桁の16進数で表されたコミット。<br/>
**例**: `faaca5c59512cdfba9402c6e67d81b4f5701d43c`

`DD_GIT_COMMIT_MESSAGE` (任意)
: コミットメッセージ。<br/>
**例**: `Initial commit message`

`DD_GIT_COMMIT_AUTHOR_NAME` (任意)
: コミットの作成者名。<br/>
**例**: `John Smith`

`DD_GIT_COMMIT_AUTHOR_EMAIL` (任意)
: コミットの作成者のメールアドレス。<br/>
**例**: `john@example.com`

`DD_GIT_COMMIT_AUTHOR_DATE` (任意)
: 作成者がコミットを提出した日時(ISO 8601 形式)。<br/>
**例**: `2021-08-16T15:41:45.000Z`

`DD_GIT_COMMIT_COMMITTER_NAME` (任意)
: コミットのコミッターの名前。<br/>
**例**: `Jane Smith`

`DD_GIT_COMMIT_COMMITTER_EMAIL` (任意)
: コミットのコミッターのメールアドレス。<br/>
**例**: `jane@example.com`

`DD_GIT_COMMIT_COMMITTER_DATE` (任意)
: コミッターがコミットを提出した日時(ISO 8601 形式)。<br/>
**例**: `2021-08-16T15:41:45.000Z`

リポジトリ、ブランチ、コミットのみを設定した場合、プラグインは `.git` フォルダーから残りの Git 情報を抽出しようとします。

使用例:

{{< code-block lang="groovy" >}}
pipeline {
  agent any
  stages {
    stage('Checkout') {
      steps {
        script {
          def gitVars = git url:'https://github.com/my-org/my-repo.git', branch:'some/feature-branch'

          // Setting Git information manually via environment variables.
          env.DD_GIT_REPOSITORY_URL=gitVars.GIT_URL
          env.DD_GIT_BRANCH=gitVars.GIT_BRANCH
          env.DD_GIT_COMMIT_SHA=gitVars.GIT_COMMIT
        }
      }
    }
    stage('Test') {
      steps {
        // Execute the rest of the pipeline.
      }
    }
  }
}
{{< /code-block >}}

## パイプラインの包含と除外 {#include-or-exclude-pipelines}

Jenkins プラグインを設定して、特定のパイプラインを含めるか除外することができます。

1. Jenkins インスタンスの Web インターフェースで、{{< ui >}}Manage Jenkins{{< /ui >}} > {{< ui >}}Configure System{{< /ui >}} に移動します。
2. 設定画面を下にスクロールして、{{< ui >}}Datadog Plugin{{< /ui >}} セクションに移動します。
3. {{< ui >}}Advanced{{< /ui >}} ボタンをクリックします。
4. {{< ui >}}Excluded Jobs{{< /ui >}}を設定します。
5. {{< ui >}}Included Jobs{{< /ui >}}を設定します。
6. 設定を保存します。

{{< ui >}}Excluded jobs{{< /ui >}}
: 監視対象から除外する Jenkins ジョブのカンマ区切りリスト。この除外は、すべてのメトリクス、トレース、イベント、およびサービスチェックに適用されます。正規表現を使用して、複数のジョブを除外対象として指定できます。<br/>
**環境変数**: `DATADOG_JENKINS_PLUGIN_EXCLUDED`<br/>
**例**: `susans-job,johns-.*,prod_folder/prod_release`

{{< ui >}}Included jobs{{< /ui >}}
: 監視対象とする Jenkins ジョブ名のカンマ区切りリスト。監視対象に含めるジョブのリストが空の場合、明示的に除外されていないすべてのジョブが監視されます。この監視対象への指定は、すべてのメトリクス、トレース、イベント、およびサービスチェックに適用されます。正規表現を使用して、複数のジョブを監視対象として指定できます。<br/>
**環境変数**: `DATADOG_JENKINS_PLUGIN_INCLUDED`<br/>
**例**: `susans-job,johns-.*,prod_folder/prod_release`

含まれるジョブと除外されるジョブのリストには正規表現を含めることができますが、グロブパターンは含めることができません。特定のプレフィックスを持つジョブを含めるには、`prefix-*` ではなく `prefix-.*` を使用します。

## 高度な設定 {#advanced-configuration}

### デフォルトのブランチ名の設定 {#set-the-default-branch-name}

パイプラインの結果を報告するには、デフォルトのブランチ名(例: `main`)を `git.default_branch` という属性のパイプラインスパンに付加します。これは通常自動的に行われますが、Jenkins からこの情報が提供されない場合など、プラグインが抽出できないことがあります。

この場合は、ビルド内の `DD_GIT_DEFAULT_BRANCH` 環境変数を使用して、デフォルトのブランチを手動で設定します。例:

{{< code-block lang="groovy" >}}
pipeline {
    agent any
    environment {
        DD_GIT_DEFAULT_BRANCH = 'main'
        ...
    }
    stages {
        ...
    }
}
{{< /code-block >}}


### パイプラインのカスタムタグの設定 {#set-custom-tags-for-your-pipelines}

Datadog プラグインは、パイプラインベースのジョブにカスタムタグを追加できる `datadog` ステップを追加します。

宣言的パイプラインでは、トップレベルのオプションブロックにステップを追加します。

{{< code-block lang="groovy" >}}
def DD_TYPE = "release"
pipeline {
    agent any
    options {
        datadog(tags: ["team:backend", "type:${DD_TYPE}", "${DD_TYPE}:canary"])
    }
    stages {
        stage('Example') {
            steps {
                echo "Hello world."
            }
        }
    }
}
{{< /code-block >}}

スクリプトパイプラインでは、関連するセクションを `datadog` ステップで囲みます。

{{< code-block lang="groovy" >}}
datadog(tags: ["team:backend", "release:canary"]){
    node {
        stage('Example') {
            echo "Hello world."
        }
    }
}
{{< /code-block >}}

#### Datadog Teams との統合 {#integrate-with-datadog-teams}
パイプラインに関連付けられたチームを表示およびフィルタリングするには、カスタムタグとして `team:<your-team>` を追加します。カスタムタグ名は、[Datadog Teams][15] のチームハンドルと完全に一致している必要があります。

### グローバルカスタムタグを設定する{#set-global-custom-tags}

Jenkins プラグインを設定して、すべてのパイプラインのトレースにカスタムタグ(グローバルタグやグローバルジョブタグなど)を送信できます。

1. Jenkins インスタンスの Web インターフェースで、{{< ui >}}Manage Jenkins{{< /ui >}} > {{< ui >}}Configure System{{< /ui >}} に移動します。
2. 設定画面を下にスクロールして、{{< ui >}}Datadog Plugin{{< /ui >}} セクションに移動します。
3. {{< ui >}}Advanced{{< /ui >}} ボタンをクリックします。
4. {{< ui >}}Global Tags{{< /ui >}}を設定します。
5. {{< ui >}}Global Job Tags{{< /ui >}}を設定します。
6. 設定を保存します。

{{< ui >}}Global tags{{< /ui >}}
: すべてのメトリクス、トレース、イベント、サービスチェックに適用するタグのカンマ区切りリストです。タグには、Jenkins コントローラーインスタンスで定義された環境変数を含めることができます。<br/>
**環境変数**: `DATADOG_JENKINS_PLUGIN_GLOBAL_TAGS`<br/>
**例**: `key1:value1,key2:${SOME_ENVVAR},${OTHER_ENVVAR}:value3`

{{< ui >}}Global job tags{{< /ui >}}
: ジョブに一致する正規表現のカンマ区切りリストと、そのジョブに適用するタグのリストです。タグには、Jenkins コントローラーインスタンスで定義された環境変数を含めることができます。タグは、`$` 記号を使用して正規表現内のマッチグループを参照できます。<br/>
**環境変数**: `DATADOG_JENKINS_PLUGIN_GLOBAL_JOB_TAGS`<br/>
**例**: `(.*?)_job_(.*?)_release, owner:$1, release_env:$2, optional:Tag3`

## Datadog でパイプラインデータを可視化 {#visualize-pipeline-data-in-datadog}

インテグレーションが正常に設定されると、パイプラインの終了後に [**CI Pipeline List**][7](CI パイプライン一覧) ページと [**Executions**][8](実行) ページの両方にデータが表示されます。

{{< ui >}}CI Pipeline List{{< /ui >}} ページには、各リポジトリのデフォルトブランチのデータのみが表示されます。詳細については、[CI パイプラインの検索と管理][28]を参照してください。

## トラブルシューティング {#troubleshooting}

### 診断フレアの生成 {#generate-diagnostic-flare}

Datadog サポートチームに問題を報告する際は、プラグインの診断フレアを生成し、問題の説明と一緒に提供してください。

フレアを生成するには、次の手順を実行します。

1. Jenkins インスタンスの Web インターフェースで、{{< ui >}}Manage Jenkins{{< /ui >}} > {{< ui >}}Troubleshooting{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}} の順に移動します。
2. 診断フレアフォームで、フレアに含める情報にチェックを入れます。デフォルトの選択が最適です。提供する情報が多いほど、問題の診断が容易になります。
3. {{< ui >}}Download{{< /ui >}}をクリックして、フレアアーカイブを生成およびダウンロードします。

### Datadog Plugin の DEBUG ログレベルの有効化 {#enable-debug-log-level-for-the-datadog-plugin}

Datadog Plugin で問題が発生した場合は、プラグインのログを `DEBUG` レベルに設定できます。このレベルを使用すると、例外がスローされた場合にスタックトレースの詳細を確認できます。

1. Jenkins インスタンスの Web インターフェースで、{{< ui >}}Manage Jenkins{{< /ui >}} > {{< ui >}}System log{{< /ui >}} の順に移動します。
2. {{< ui >}}Add new log recorder{{< /ui >}} ボタンをクリックします。
3. ログレコーダー名を入力します。例: **Datadog Plugin Logs**。
4. 以下のロガーをリストに追加します。
    - Logger: `org.datadog.jenkins.plugins.datadog.clients` -> Log Level `ALL`
    - Logger: `org.datadog.jenkins.plugins.datadog.traces` -> Log Level `ALL`
    - Logger: `org.datadog.jenkins.plugins.datadog.logs` -> Log Level `ALL`
    - Logger: `org.datadog.jenkins.plugins.datadog.model` -> Log Level `ALL`
    - Logger: `org.datadog.jenkins.plugins.datadog.listeners` -> Log Level `ALL`
5. 設定を保存します。

ロガーを複数のログレコーダーに分けることも検討してください。

ログレコーダーの設定が完了したら、{{< ui >}}Manage Jenkins{{< /ui >}} > {{< ui >}}System log{{< /ui >}}から目的のログレコーダーにアクセスして、`DEBUG`モードでログを確認できます。

Jenkinsパイプラインをトリガーした場合、{{< ui >}}Datadog Plugin Logs{{< /ui >}}内でメッセージ`Send pipeline traces`を検索できます。このメッセージは、プラグインが CI Visibility データを Datadog Agent に送信していることを示しています。

{{< code-block lang="text" >}}
Send pipeline traces.
...
Send pipeline traces.
...
{{< /code-block >}}

### パイプライン実行データが Datadog で利用できない {#pipeline-executions-data-is-not-available-in-datadog}

#### HTTP接続チェック{#http-connectivity-check}

Jenkins インスタンスが HTTP プロキシの背後にある場合は、{{< ui >}}Manage Jenkins{{< /ui >}} > {{< ui >}}Manage Plugins{{< /ui >}} > {{< ui >}}Advanced tab{{< /ui >}} に移動し、プロキシ設定が正しいことを確認してください: 
- Datadog プラグインが Datadog Agent にデータを送信するように設定されている場合は、Agent ホストが {{< ui >}}No Proxy Hosts{{< /ui >}} セクションに追加されていることを確認してください。
- Datadog プラグインが Datadog に直接データを送信するように設定されている場合(エージェントレスモード)、Datadog ホストが {{< ui >}}No Proxy Hosts{{< /ui >}} セクションに追加されていることを確認してください。以下の表は、サポートされているDatadogサイトとそれに対応するホスト値を示しています。

| Datadogサイト | ホスト値 |
| ------------ | ----------------------- |
| US1          | datadoghq.com           |
| US3          | us3.datadoghq.com       |
| US5          | us5.datadoghq.com       |
| EU1          | datadoghq.eu            |
| AP1          | ap1.datadoghq.com       |
| UK1          | uk1.datadoghq.com       |

#### Datadog Plugin がサーバーにペイロードを書き込めない {#the-datadog-plugin-cannot-write-payloads-to-the-server}

{{< ui >}}Jenkins Log{{< /ui >}}に以下のエラーメッセージが表示される場合は、プラグインの設定が正しいことを確認してください。

{{< code-block lang="text" >}}
Error writing to server
{{< /code-block >}}

`localhost` をホスト名として使用している場合は、代わりにサーバーのホスト名に変更してください。

### Jenkins ログが Datadog で利用できません {#jenkins-logs-are-not-available-in-datadog}

Datadog プラグインが Datadog Agent にデータを送信するように設定されている場合は、以下の手順を実行します。
- Agent で TCP 経由のカスタムログ収集が[有効化および設定されている][29]ことを確認してください。
- プラグイン設定 UI に移動し、{{< ui >}}Test logs connection{{< /ui >}} をクリックしてログの接続性を確認します。

### Datadog Plugin セクションが Jenkins 設定に表示されない {#the-datadog-plugin-section-does-not-appear-in-the-jenkins-configuration}

Datadog Plugin セクションが Jenkins 設定セクションに表示されない場合は、プラグインが有効になっていることを確認してください。手順は以下の通りです。

1. Jenkins インスタンスの Web インターフェースで、{{< ui >}}Manage Jenkins{{< /ui >}} > {{< ui >}}Manage Plugins{{< /ui >}} に移動します。
2. {{< ui >}}Installed{{< /ui >}} タブで {{< ui >}}Datadog Plugin{{< /ui >}} を検索します。
3. {{< ui >}}Enabled{{< /ui >}} チェックボックスがオンになっていることを確認します。
4. ここでプラグインを有効にした場合は、`/safeRestart` URL パスを使用して Jenkins インスタンスを再起動します。

### CI Visibility オプションが Datadog Plugin セクションに表示されない。{#the-ci-visibility-option-does-not-appear-in-the-datadog-plugin-section}

CI Visibility オプションが Datadog Plugin セクションに表示されない場合は、正しいバージョンがインストールされていることを確認し、Jenkins インスタンスを再起動します。手順は以下の通りです。

1. Jenkins インスタンスの Web インターフェースで、{{< ui >}}Manage Jenkins{{< /ui >}} > {{< ui >}}Manage Plugins{{< /ui >}} に移動します。
2. {{< ui >}}Installed{{< /ui >}} タブで {{< ui >}}Datadog Plugin{{< /ui >}} を検索します。
3. インストールされているバージョンが正しいことを確認します。
4. `/safeRestart` URL パスを使用して Jenkins インスタンスを再起動します。

### インフラストラクチャのメトリクスが Jenkins パイプラインと関連付けられない {#infrastructure-metrics-do-not-get-correlated-with-jenkins-pipelines}

[インフラストラクチャのメトリクスを Jenkins パイプラインと関連付ける][11]ための手順を完了していることを確認してください。

手順に従った後でもインフラストラクチャのメトリクスが Jenkins パイプラインと関連付けられない場合は、
Jenkins インスタンスを再起動してみてください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/
[2]: /ja/agent/cluster_agent/admission_controller/
[3]: https://plugins.jenkins.io/datadog/
[4]: https://wiki.jenkins-ci.org/display/JENKINS/Plugins#Plugins-Howtoinstallplugins
[7]: https://app.datadoghq.com/ci/pipelines
[8]: https://app.datadoghq.com/ci/pipeline-executions
[9]: https://plugins.jenkins.io/kubernetes/#plugin-content-pod-template
[10]: /ja/continuous_integration/pipelines/jenkins/?tab=linux#logs-storage
[11]: /ja/continuous_integration/pipelines/jenkins/?tab=agentlessusinganapikey#correlate-infrastructure-metrics
[12]: /ja/continuous_integration/pipelines/custom_tags_and_measures/
[14]: /ja/agent/
[15]: /ja/account_management/teams/
[16]: /ja/continuous_integration/tests/
[17]: /ja/continuous_integration/tests/setup/
[18]: /ja/tracing/trace_collection/library_config/
[19]: https://www.jenkins.io/
[20]: /ja/glossary/#manual-step
[21]: /ja/glossary/#queue-time
[22]: /ja/glossary/#custom-tag
[23]: /ja/glossary/#custom-measure
[24]: /ja/glossary/#parameter
[25]: /ja/glossary/#pipeline-failure
[26]: /ja/glossary/#custom-span
[27]: /ja/logs/guide/best-practices-for-log-management/
[28]: /ja/continuous_integration/search/#search-for-pipelines
[29]: /ja/agent/logs/?tab=tcpudp#custom-log-collection
[30]: /ja/extend/dogstatsd/
[31]: /ja/containers/docker/apm/#tracing-from-the-host
[32]: /ja/glossary/#running-pipeline
[33]: /ja/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[34]: /ja/glossary/#pipeline-execution-time