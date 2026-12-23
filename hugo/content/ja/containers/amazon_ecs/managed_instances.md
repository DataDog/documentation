---
description: Amazon Elastic Container Service Managed Instances への Datadog Agent のインストールと設定
further_reading:
- link: /agent/amazon_ecs/logs/
  tag: ドキュメント
  text: アプリケーションログの収集
- link: /agent/amazon_ecs/apm/
  tag: ドキュメント
  text: アプリケーショントレースの収集
- link: /agent/amazon_ecs/data_collected/#metrics
  tag: ドキュメント
  text: ECS メトリクスの収集
- link: /agent/amazon_ecs/tags/
  tag: ドキュメント
  text: コンテナから出力されるすべてのデータへのタグの割り当て
- link: https://www.datadoghq.com/blog/ecs-default-monitors/
  tag: ブログ
  text: デフォルトのモニターと ECS Explorer による ECS の問題の早期検出と修正
title: Amazon ECS Managed Instances
---
Datadog Container Monitoring を使用すると、[Amazon ECS Managed Instances][29] で実行されているアプリケーションを可視化できます。

### 仕組み{#how-it-works}
Datadog で ECS Managed Instances を監視するには、Datadog Agent を **デーモンタスク** として実行します。デーモンタスクを使用すると、マネージドインスタンスがクラスターに参加するたびに、ECS が各ホストに自動的にデプロイできます。これにより、アプリケーションのタスク定義を変更することなく、インスタンス上のすべてのコンテナを完全に可視化できます。

## セットアップ{#setup}

<div class="alert alert-info">このセットアップには、Datadog Agent 7.77.0 以降が必要です。</div>

以下の手順は、ECS Managed Instances クラスターが設定済みであることを前提としています。クラスターの作成については、[Amazon ECS Managed Instances のドキュメント][1]を参照します。

1. [デーモンタスク定義ファイルを作成する](#create-a-daemon-task-definition-file)
2. [デーモンタスク定義を登録する](#register-the-daemon-task-definition)
3. [デーモンの作成](#create-the-daemon)

### デーモンタスク定義ファイルの作成{#create-a-daemon-task-definition-file}

この ECS デーモンタスク定義は、必要な設定で Datadog Agent コンテナを起動します。

1. Download [datadog-agent-ecs-managed-instances-daemon.json][7].このファイルは、コアインフラストラクチャの監視に必要な最小限の設定を提供します。さまざまな機能を有効にしたその他のデーモンタスク定義ファイルのサンプルについては、このページの[追加の Agent 機能の設定][27]セクションを参照します。
2. デーモンタスク定義ファイルを変更します: 
    - `<YOUR_DATADOG_API_KEY>` をアカウントの[Datadog API キー][5]に置き換えて、`DD_API_KEY` 環境変数を設定します。または、[AWS Secrets Manager に保存されているシークレットの ARN を指定][9]することもできます。
    - `DD_SITE` 環境変数を[Datadog サイト][10]に設定します。サイトは次のとおりです: {{< region-param key="dd_site" code="true" >}}
3. (オプション) Agent のヘルスチェックを追加するには、ECS デーモンタスク定義に次を追加します: 
    ```json
    "healthCheck": {
      "retries": 3,
      "command": ["CMD-SHELL","agent health"],
      "timeout": 5,
      "interval": 30,
      "startPeriod": 15
    }
    ```

### デーモンタスク定義の登録 {#register-the-daemon-task-definition}

{{< tabs >}}
{{% tab "AWS Console" %}}

1. [AWS Console][1] にログインし、Elastic Container Service セクションに移動します。
2. ナビゲーションペインで{{< ui >}}Daemon Task Definitions{{< /ui >}}を選択します。{{< ui >}}Create new daemon task definition{{< /ui >}}メニューで、{{< ui >}}Create new daemon task definition with JSON{{< /ui >}}を選択します。
3. JSON エディターボックスに、デーモンタスク定義ファイルの内容を貼り付けます。
4. {{< ui >}}Create{{< /ui >}}を選択します。

[1]: https://aws.amazon.com/console
{{% /tab %}}

{{% tab "AWS CLI" %}}
[AWS CLI][1]を使用して、次のコマンドを実行します。

```bash
aws ecs register-daemon-task-definition --cli-input-json file://<path to datadog-agent-ecs-managed-instances-daemon.json>
```
[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}


### デーモンの作成 {#create-the-daemon}

デーモンはキャパシティプロバイダーにアタッチされ、そのキャパシティプロバイダー内の各マネージドインスタンスに自動的にデプロイされます。

{{< tabs >}}
{{% tab "AWS Console" %}}
1. [AWS Web Console][1] にログインし、Elastic Container Service セクションに移動します。
2. Datadog Agent を実行するクラスターを選択します。
3. {{< ui >}}Daemons{{< /ui >}}タブで、{{< ui >}}Create{{< /ui >}}をクリックします。
4. {{< ui >}}Daemon Task Definition{{< /ui >}}には、前の手順で作成したデーモンタスク定義を選択します。
5. {{< ui >}}Daemon name{{< /ui >}}を入力します。
6. {{< ui >}}Capacity Provider{{< /ui >}}には、クラスターに関連付けられたキャパシティプロバイダーを選択します。
7. 必要に応じて、残りのオプションフィールドに入力します。
8. {{< ui >}}Create{{< /ui >}}をクリックします。

[1]: https://aws.amazon.com/console
{{% /tab %}}
{{% tab "AWS CLI" %}}
[AWS CLI][1]を使用して、次のコマンドを実行します。

```bash
aws ecs create-daemon \
--daemon-name <DAEMON_NAME> \
--daemon-task-definition-arn <DAEMON_TASK_DEFINITION_ARN> \
--cluster-arn <CLUSTER_ARN> \
--capacity-provider-arns <CAPACITY_PROVIDER_ARN>
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

## Datadog Agentの追加機能の設定 {#set-up-additional-datadog-agent-features}

### メトリクスの収集 {#metrics-collection}

インテグレーションを有効にするには、ECSタスク定義内のアプリケーションコンテナにDockerラベルアノテーションを追加します。

#### インテグレーションの追加 {#add-an-integration}

##### タスク定義の更新 {#update-the-task-definition}

{{< tabs >}}
{{% tab "AWS Console" %}}

1. [AWS Web Console][1] にログインし、ECS セクションに移動します。
2. アプリケーションが実行されているクラスターを選択します。
3. {{< ui >}}Tasks{{< /ui >}} タブをクリックし、アプリケーションの {{< ui >}}Task definition{{< /ui >}} をクリックします。
4. {{< ui >}}Create new revision{{< /ui >}} ボタンをクリックします。
5. アプリケーションコンテナの下に、以下の{{< ui >}}Docker labels{{< /ui >}}を追加します。

| キー| 値|
|-------------------------------|-------------------------------------------------|
| com.datadoghq.ad.instances    | `[{"host": "%%host%%", "port": <PORT_NUMBER>}]` |
| com.datadoghq.ad.check_names  | `["<CHECK_NAME>"]`                              |
| com.datadoghq.ad.init_configs | `[{}]`                                          |

6. {{< ui >}}Update{{< /ui >}} ボタンをクリックし、次に {{< ui >}}Create{{< /ui >}} ボタンをクリックします。

[1]: https://aws.amazon.com/console
{{% /tab %}}
{{% tab "AWS CLI" %}}

タスク定義 JSON のアプリケーションコンテナに `dockerLabels` を追加し、[AWS CLI][1] を使用して新しいリビジョンを登録します: 

```json
{
  "containerDefinitions": [
    {
      "name": "<APP_CONTAINER_NAME>",
      "dockerLabels": {
        "com.datadoghq.ad.instances": "[{\"host\": \"%%host%%\", \"port\": <PORT_NUMBER>}]",
        "com.datadoghq.ad.check_names": "[\"<CHECK_NAME>\"]",
        "com.datadoghq.ad.init_configs": "[{}]"
      }
    }
  ]
}
```

```bash
aws ecs register-task-definition --cli-input-json file://<path-to-task-definition.json>
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

##### サービスの更新{#update-the-service}

{{< tabs >}}
{{% tab "AWS Console" %}}

1. クラスター内で、{{< ui >}}Services{{< /ui >}}タブをクリックし、次に{{< ui >}}Service Name{{< /ui >}}をクリックします。
2. {{< ui >}}Update{{< /ui >}} ボタンをクリックします。
3. {{< ui >}}Task Definition{{< /ui >}}については、ドロップダウンメニューから最新の{{< ui >}}Revision{{< /ui >}}を選択します。
4. {{< ui >}}Update Service{{< /ui >}} ボタンをクリックします。

{{% /tab %}}
{{% tab "AWS CLI" %}}

[AWS CLI][1] を使用して、新しいタスク定義リビジョンでサービスを更新します: 

```bash
aws ecs update-service --cluster <CLUSTER_NAME> \
--service <SERVICE_NAME> \
--task-definition <TASK_DEFINITION_ARN>
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

#### 例{#examples}

{{< tabs >}}
{{% tab "AWS Console" %}}
Redis コンテナの Docker ラベルを [AWS Web Console][1] で入力するには、次の表を使用します: 

| キー| 値|
|-------------------------------|----------------------------------------|
| com.datadoghq.ad.instances    | `[{"host": "%%host%%", "port": 6379}]` |
| com.datadoghq.ad.check_names  | `["redisdb"]`                          |
| com.datadoghq.ad.init_configs | `[{}]`                                 |

[1]: https://aws.amazon.com/console
{{% /tab %}}
{{% tab "AWS CLI" %}}
[AWS CLI][1] を使用して Redis コンテナに Docker ラベルを設定するには、`containerDefinitions` の下に次の JSON を使用します: 

```json
{
  "name": "redis",
  "image": "redis:latest",
  "essential": true,
  "dockerLabels": {
    "com.datadoghq.ad.instances": "[{\"host\": \"%%host%%\", \"port\": 6379}]",
    "com.datadoghq.ad.check_names": "[\"redisdb\"]",
    "com.datadoghq.ad.init_configs": "[{}]"
  }
}
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

#### 代替: 設定ファイルのマウント{#alternative-mount-a-configuration-file}

カスタムインテグレーション設定を提供するために、設定ファイルを Datadog Agent コンテナに直接マウントすることもできます。

次のファイル構造を作成します: 

```
|- datadog
  |- Dockerfile
  |- conf.d
    |-redis.yaml
```

`redis.yaml` ファイルには、[Redis][28] インテグレーションの設定が含まれています。

{{< code-block lang="yaml" filename="redis.yaml" disable_copy="false" collapsible="true" >}}
ad_identifiers:
  - redis

init_config:

instances:
    - host: %%host%%
      port: 6379
{{< /code-block >}}

`Dockerfile` は、Datadog Agent イメージをビルドし、`redis.yaml` ファイルを正しい場所に含めるために使用します: 

{{< code-block lang="Dockerfile" filename="Dockerfile" disable_copy="false" collapsible="true" >}}
FROM public.ecr.aws/datadog/agent:latest

COPY conf.d/ /etc/datadog-agent/conf.d/
{{< /code-block >}}

イメージをビルドしてイメージレジストリにプッシュしたら、ECS デーモンタスク定義でカスタムイメージを参照します: 

```
{
    "containerDefinitions": [
        {
            "image": "<registry-domain>/<namespace-or-account>/<repository>:<tag>",
            "name": "datadog-agent",
            ...
        }
    ],
    ...
}
```

### トレース収集 (APM){#trace-collection-apm}

セットアップに応じてアプリケーションをインストルメント化します: 

| 言語|
|------------------------------------|
| [Java][17] |
| [Python][18] |
| [Ruby][19] |
| [Go][20] |
| [Node.js][21] |
| [PHP][22] |
| [C++][23] |
| [.NET Core][24] |
| [.NET Framework][25] |

#### UDS {#uds}

推奨される方法は Unix Domain Socket (UDS) です。デーモンエージェントはホストのファイルシステム上にソケットを公開しており、アプリケーションタスクは同じホストパスをマウントすることでこれにアクセスします。

完全なデーモンタスク定義については、サンプル[datadog-agent-ecs-managed-instances-daemon-apm.json][37]ファイルを参照してください。

**デーモンタスク定義を更新し**、`dd-sockets` ホストボリュームとマウントを追加します: 

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            ...
            "mountPoints": [
                ...
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": false,
                    "sourceVolume": "dd-sockets"
                }
            ]
        }
    ],
    "volumes": [
        ...
        {
            "host": {
                "sourcePath": "/var/run/datadog"
            },
            "name": "dd-sockets"
        }
    ]
}
```

Agent は、`/var/run/datadog/apm.socket` および `/var/run/datadog/dsd.socket` にソケットファイルを保持します。

**各アプリケーションタスク定義を更新して**、同じホストパスをマウントし、トレーサーを設定します: 

```json
{
    "containerDefinitions": [
        {
            "name": "<APP_CONTAINER_NAME>",
            ...
            "environment": [
                {
                    "name": "DD_TRACE_AGENT_URL",
                    "value": "unix:///var/run/datadog/apm.socket"
                }
            ],
            "mountPoints": [
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": true,
                    "sourceVolume": "dd-sockets"
                }
            ]
        }
    ],
    "volumes": [
        {
            "host": {
                "sourcePath": "/var/run/datadog"
            },
            "name": "dd-sockets"
        }
    ]
}
```

### ログ収集 {#log-collection}

<div class="alert alert-info">ログ収集に使用する <code>json-file</code> ログドライバーには Datadog Agent 7.87.0+ が必要です。</div>

デーモン Agent は、`json-file` ログドライバーを使用するコンテナからログを収集します。ECS は、これらの各コンテナのログをインスタンス上のディレクトリに書き込みます。ログドライバーボリュームにより、Agent コンテナはこれらのディレクトリへの読み取りアクセス権を取得します。

完全なデーモンタスク定義については、サンプルファイル [datadog-agent-ecs-managed-instances-daemon-logs.json][38] を参照します。

**デーモンタスク定義を更新して**ログ収集を有効にし、ログドライバーボリュームを追加して、Agent コンテナにマウントします: 

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            ...
            "environment": [
                ...
                {
                    "name": "DD_LOGS_ENABLED",
                    "value": "true"
                },
                {
                    "name": "DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL",
                    "value": "true"
                }
            ],
            "mountPoints": [
                ...
                {
                    "containerPath": "/var/log/ecs/json-file",
                    "sourceVolume": "json_file_logs",
                    "readOnly": true
                }
            ]
        }
    ],
    "volumes": [
        ...
        {
            "name": "json_file_logs",
            "logDriverVolumeConfiguration": {
                "driver": "json-file"
            }
        }
    ]
}
```

Agent は `/var/log/ecs/json-file` からログを読み取るため、そのパスにボリュームをマウントします。デーモンタスク定義を登録するには、AWS CLI v2.39.4 以降、または `logDriverVolumeConfiguration` をサポートする AWS SDK のバージョンを使用します。

**アプリケーションタスク定義を更新し**、`json-file` ログドライバーを使用するように設定します。ログを収集する各コンテナに対して、`logConfiguration` を設定します: 

```json
{
    "containerDefinitions": [
        {
            "name": "<APP_CONTAINER_NAME>",
            ...
            "logConfiguration": {
                "logDriver": "json-file"
            }
        }
    ]
}
```

更新したタスク定義を登録し、デーモンとサービスを更新して新しいリビジョンを使用するようにします。詳細については、[Amazon ECS Managed Daemons][41] を参照してください。

<div class="alert alert-warning">デーモンを更新すると、コンテナインスタンスをドレインして置き換えるローリングデプロイメントが開始されます。</div>

Agent は、ECS タスク、サービス、クラスターなど、各コンテナのタグをそのコンテナのログに適用します。

#### 別のログドライバーを使用するコンテナ{#containers-that-use-another-log-driver}

Agent は、`json-file` ログドライバーを使用するコンテナからのみログを収集します。`DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL` が `true` の場合、Agent は `awslogs` など、別のログドライバーを使用する各コンテナにフラグを立てます。これらの各コンテナについて、Agent は自身のログに警告を書き込み、Agent のステータスにエラーを報告します。これらのメッセージを回避するには、次のいずれかを実行します。

- [これらのコンテナをログ収集から除外する][39]。
- `DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL` は設定せず、[Autodiscovery ラベル][40]を使用して個々のコンテナのログを設定します。

別のログドライバーを使用するコンテナからログを収集するには、以下のいずれかの代替手段を使用します。

- **AWS FireLens**: アプリケーションタスク定義で Fluent Bit サイドカーを設定します。セットアップ手順については、[ECS Fargate ログ収集ドキュメント][14]を参照します。
- **`awslogs`ログドライバー**: ログを Amazon CloudWatch Logs にルーティングし、[CloudWatch Logs Lambda フォワーダー][30]またはサブスクリプションフィルターを使用して Datadog に転送します。

### プロセス収集 {#process-collection}

すべてのコンテナの Live Process 情報を収集して Datadog に送信するには、`DD_PROCESS_AGENT_ENABLED` 環境変数を使用してデーモンタスク定義を更新します。

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            ...
            "environment": [
                ...
                {
                    "name": "DD_PROCESS_AGENT_ENABLED",
                    "value": "true"
                }
            ]
        }
    ]
}
```

### Cloud Network Monitoring {#cloud-network-monitoring}

<div class="alert alert-danger">
この機能は Linux でのみ利用可能です。
</div>

完全なデーモンタスク定義については、サンプルファイル [datadog-agent-ecs-managed-instances-daemon-sysprobe.json][35] を参照します。

既存のデーモンタスク定義を更新して、以下の設定を含めます: 

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            ...
            "environment": [
                ...
                {
                    "name": "DD_SYSTEM_PROBE_NETWORK_ENABLED",
                    "value": "true"
                }
            ],
            "linuxParameters": {
                "capabilities": {
                    "add": [
                        "SYS_ADMIN",
                        "SYS_RESOURCE",
                        "SYS_PTRACE",
                        "NET_ADMIN",
                        "NET_BROADCAST",
                        "NET_RAW",
                        "IPC_LOCK",
                        "CHOWN"
                    ]
                }
            },
            "mountPoints": [
                ...
                {
                    "containerPath": "/sys/kernel/debug",
                    "sourceVolume": "debug",
                    "readOnly": false
                }
            ]
        }
    ],
    "volumes": [
        ...
        {
            "name": "debug",
            "host": {
                "sourcePath": "/sys/kernel/debug"
            }
        }
    ]
}
```

詳細については、[Cloud Network Monitoring][36]のドキュメントを参照してください。

## サイドカーからデーモンセットアップへの移行 {#migrate-from-sidecar-to-daemon-setup}

以下の手順に従って、従来のサイドカーデプロイメントからデーモンデプロイメントに移行します。

### 1. デーモンのセットアップ {#1-set-up-the-daemon}

このページの [Setup](#setup) 手順に従ってデーモンタスク定義を作成して登録し、クラスター上にデーモンを作成します。

### 2. アプリケーションタスク定義からの Datadog Agent サイドカーの削除 {#2-remove-the-datadog-agent-sidecar-from-application-task-definitions}

`datadog-agent` サイドカーコンテナを含む各アプリケーションタスク定義について、`containerDefinitions` から `datadog-agent` エントリを削除します。

### 3. APM 設定の更新 {#3-update-apm-configuration}

デーモン Agent は、共有のタスク内ボリュームではなく、ホストファイルシステム上でトレースソケットを公開します。各アプリケーションタスク定義を更新して、ホストパスを使用するようにします。

サイドカーのセットアップで使用していた共有の空ボリューム (`"host": {}`) を **削除**し、**ホストパスボリュームに置き換え**ます: 

```json
{
    "containerDefinitions": [
        {
            "name": "<APP_CONTAINER_NAME>",
            "environment": [
                {
                    "name": "DD_TRACE_AGENT_URL",
                    "value": "unix:///var/run/datadog/apm.socket"
                }
            ],
            "mountPoints": [
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": true,
                    "sourceVolume": "dd-sockets"
                }
            ]
        }
    ],
    "volumes": [
        {
            "host": {
                "sourcePath": "/var/run/datadog"
            },
            "name": "dd-sockets"
        }
    ]
}
```

以前にサイドカーの `localhost` アドレスを使用して UDP (User Datagram Protocol) 経由でトレースを収集していた場合は、上記の設定を使用して UDS (Unix ドメインソケット) に切り替えます。

### 4. プロセス収集の更新 {#4-update-process-collection}

サイドカーセットアップでは、プロセス収集を有効にするために `pidMode: task` を使用していました。デーモンセットアップでは、代わりに `DD_PROCESS_CONFIG_PROCESS_COLLECTION_ENABLED` 環境変数を使用します。

アプリケーションタスク定義から `pidMode` パラメータを削除します。次に、デーモンタスク定義に以下が含まれていることを確認します: 

```json
{
    "name": "DD_PROCESS_CONFIG_PROCESS_COLLECTION_ENABLED",
    "value": "true"
}
```

### 5. 更新したタスク定義の登録とデプロイ {#5-register-and-deploy-the-updated-task-definitions}

上記の変更を完了した後、更新した各アプリケーションタスク定義を登録し、関連するサービスを再デプロイします。

{{< tabs >}}
{{% tab "AWS Console" %}}

1. [AWS Console] で、[{{< ui >}}Elastic Container Service{{< /ui >}}] > [{{< ui >}}Task Definitions{{< /ui >}}] に移動します。
2. アプリケーションタスク定義を選択し、[{{< ui >}}Create new revision with JSON{{< /ui >}}] をクリックします。
3. 変更を適用し、[{{< ui >}}Create{{< /ui >}}] をクリックします。
4. このタスク定義を使用しているサービスに移動し、[{{< ui >}}Update{{< /ui >}}] をクリックして新しいリビジョンを選択し、[{{< ui >}}Update Service{{< /ui >}}] をクリックします。

{{% /tab %}}
{{% tab "AWS CLI" %}}

```bash
aws ecs register-task-definition --cli-input-json file://<path-to-updated-task-definition.json>
aws ecs update-service --cluster <CLUSTER_NAME> --service <SERVICE_NAME> --task-definition <NEW_TASK_DEFINITION_ARN>
```

{{% /tab %}}
{{< /tabs >}}

## サイドカーセットアップ (レガシー) {#sidecar-setup-legacy}

<div class="alert alert-warning">

デーモンスケジューリングは、ECS Managed Instances で推奨されるデプロイ方法です。新規デプロイでは、代わりに [デーモンセットアップ][34] を使用します。

</div>

サイドカーデプロイモデルでは、Datadog Agent は各アプリケーションタスク定義内の追加コンテナとして実行されます。

### タスク定義ファイルの作成 {#create-the-task-definition-file}

1. Download [datadog-agent-ecs-managed-instances-sidecar.json][31].このファイルは、コアインフラストラクチャ監視のための最小限の設定を提供します。
2. タスク定義ファイルを変更します: 
    - `DD_API_KEY` 環境変数を設定し、`<YOUR_API_KEY>` をお使いのアカウントの [Datadog API キー][5] に置き換えます。または、[AWS Secrets Manager に保存されているシークレットの ARN を指定][9]することもできます。
    - `DD_SITE` 環境変数を、お使いの [Datadog サイト][10] に設定します。サイトは次のとおりです: {{< region-param key="dd_site" code="true" >}}

### タスク定義の登録 {#register-the-task-definition}

{{< tabs >}}
{{% tab "AWS Console" %}}

1. [AWS Console] にログインし、Elastic Container Service セクションに移動します。
2. ナビゲーションペインで [{{< ui >}}Task Definitions{{< /ui >}}] を選択します。[{{< ui >}}Create new task definition{{< /ui >}}] メニューで [{{< ui >}}Create new task definition with JSON{{< /ui >}}] を選択します。
3. JSON エディタボックスに、タスク定義ファイルの内容を貼り付けます。
4. [{{< ui >}}Create{{< /ui >}}] を選択します。

[1]: https://aws.amazon.com/console
{{% /tab %}}

{{% tab "AWS CLI" %}}
[AWS CLI][1] を使用して、次のコマンドを実行します: 

```bash
aws ecs register-task-definition --cli-input-json file://<path to datadog-agent-ecs-managed-instances-sidecar.json>
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

### レプリカサービスとしてのタスクの実行 {#run-the-task-as-a-replica-service}

{{< tabs >}}
{{% tab "AWS Console" %}}

1. [AWS Web Console][1]にログインし、Elastic Container Serviceセクションに移動します。
2. Datadog Agentを実行するクラスターを選択します。
3. [{{< ui >}}Services{{< /ui >}}] タブで、[{{< ui >}}Create{{< /ui >}}] をクリックします。
4. [{{< ui >}}Task Definition{{< /ui >}}] には、前の手順で作成したタスクを選択します。
5. [{{< ui >}}Service name{{< /ui >}}] を入力します。
6. [{{< ui >}}Launch type{{< /ui >}}] には [{{< ui >}}Capacity Provider{{< /ui >}}] を選択し、クラスターに関連付けられた Managed Instance キャパシティプロバイダーを選択します。
7. [{{< ui >}}Number of tasks{{< /ui >}}] に `1` と入力します。[{{< ui >}}Next step{{< /ui >}}] をクリックします。
8. 残りの任意のフィールドは、必要に応じて入力します。
9. [{{< ui >}}Create service{{< /ui >}}] をクリックします。

[1]: https://aws.amazon.com/console
{{% /tab %}}

{{% tab "AWS CLI" %}}
[AWS CLI][1]を使用して、次のコマンドを実行します。

```bash
aws ecs create-service --cluster <CLUSTER_NAME> \
--service-name <SERVICE_NAME> \
--task-definition <TASK_DEFINITION_ARN> \
--desired-count 1
```

[1]: https://aws.amazon.com/cli
{{% /tab %}}
{{< /tabs >}}

### トレース収集 (APM (アプリケーションパフォーマンスモニタリング)) {#trace-collection-apm-1}

#### UDP {#udp}

UDP経由でトレースを収集するには、`DD_AGENT_HOST`を設定しないでください。`localhost`のデフォルト値をそのまま使用します。

#### UDS {#uds-1}

UDS 経由でトレースを収集するには、次の手順に従います。
1. `volumes`パラメータを使用して、タスク定義に空のボリュームを追加します。
2. `mountPoints`パラメータを使用して、エージェントおよびアプリケーションコンテナにボリュームをマウントします。
3. アプリケーションコンテナの環境変数 `DD_DOGSTATSD_SOCKET` を設定し、その値を `/var/run/datadog/dsd.socket` にします。

**例**: UDS経由でトレースを収集するように設定されたコンテナ定義

```json
{
    "containerDefinitions": [
        {
            "image": "public.ecr.aws/datadog/agent:latest",
            "mountPoints": [
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": false,
                    "sourceVolume": "dd-sockets"
                }
            ],
            "name": "datadog-agent",
            ...
        },
        {
            "environment": [
                {
                    "name": "DD_DOGSTATSD_SOCKET",
                    "value": "/var/run/datadog/dsd.socket"
                }
            ],
            "mountPoints": [
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": false,
                    "sourceVolume": "dd-sockets"
                }
            ],
            "name": "app",
            ...
        }
    ],
    "volumes": [
        {
            "host": {},
            "name": "dd-sockets"
        }
    ]
}
```

### プロセス収集 {#process-collection-1}

Datadog では、[[Live Processes](ライブプロセス) ページ][32]を使用して ECS Managed Instances 内のプロセスを監視できます。プロセス収集を有効にするには、タスク定義に [`PidMode` パラメータ][33] を追加し、次のように `task` に設定します。

```json
"pidMode": "task"
```

## トラブルシューティング {#troubleshooting}

ヘルプが必要ですか？[Datadogサポート][26]にお問い合わせください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/getting-started-managed-instances.html
[5]: https://app.datadoghq.com/organization-settings/api-keys
[7]: /ja/resources/json/datadog-agent-ecs-managed-instances-daemon.json
[9]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/specifying-sensitive-data-tutorial.html
[10]: /ja/getting_started/site/
[14]: https://docs.datadoghq.com/ja/integrations/ecs_fargate/?tab=awscli#log-collection
[17]: https://docs.datadoghq.com/ja/tracing/trace_collection/dd_libraries/java?tab=containers#automatic-instrumentation
[18]: https://docs.datadoghq.com/ja/tracing/trace_collection/dd_libraries/python?tab=containers#instrument-your-application
[19]: https://docs.datadoghq.com/ja/tracing/trace_collection/dd_libraries/ruby#instrument-your-application
[20]: https://docs.datadoghq.com/ja/tracing/trace_collection/dd_libraries/go/?tab=containers#activate-go-integrations-to-create-spans
[21]: https://docs.datadoghq.com/ja/tracing/trace_collection/dd_libraries/nodejs?tab=containers#instrument-your-application
[22]: https://docs.datadoghq.com/ja/tracing/trace_collection/dd_libraries/php?tab=containers#automatic-instrumentation
[23]: https://docs.datadoghq.com/ja/tracing/trace_collection/dd_libraries/cpp?tab=containers#instrument-your-application
[24]: https://docs.datadoghq.com/ja/tracing/trace_collection/dd_libraries/dotnet-core?tab=containers#custom-instrumentation
[25]: https://docs.datadoghq.com/ja/tracing/trace_collection/dd_libraries/dotnet-framework?tab=containers#custom-instrumentation
[26]: https://docs.datadoghq.com/ja/help/
[27]: #set-up-additional-datadog-agent-features
[28]: https://docs.datadoghq.com/ja/integrations/redis/?tab=ecs
[29]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ManagedInstances.html
[30]: https://docs.datadoghq.com/ja/logs/guide/send-aws-services-logs-with-the-datadog-lambda-function/
[31]: /ja/resources/json/datadog-agent-ecs-managed-instances-sidecar.json
[32]: /ja/process
[33]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_definition_parameters.html#task_definition_pidmode
[34]: #setup
[35]: /ja/resources/json/datadog-agent-ecs-managed-instances-daemon-sysprobe.json
[36]: /ja/network_monitoring/cloud_network_monitoring/
[37]: /ja/resources/json/datadog-agent-ecs-managed-instances-daemon-apm.json
[38]: /ja/resources/json/datadog-agent-ecs-managed-instances-daemon-logs.json
[39]: /ja/containers/guide/container-discovery-management/
[40]: /ja/containers/amazon_ecs/logs/#autodiscovery-labels
[41]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/managed-daemons.html