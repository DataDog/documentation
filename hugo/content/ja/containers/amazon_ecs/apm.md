---
aliases:
- /ja/agent/amazon_ecs/apm
description: Amazon ECS で実行されるコンテナ化アプリケーションの APM トレース収集の設定
further_reading:
- link: /agent/amazon_ecs/logs/
  tag: ドキュメント
  text: アプリケーションログの収集
- link: /agent/amazon_ecs/tags/
  tag: ドキュメント
  text: コンテナから出力されるすべてのデータへのタグの割り当て
title: ECS アプリケーションのトレース
---
## 概要 {#overview}

ECS コンテナからトレースを収集するには、以下の説明に従って Agent とアプリケーションコンテナの両方のタスク定義を更新します。以前に使用した [タスク定義ファイル][3]を変更して[更新したタスク定義を登録][4]するか、Amazon Web UI からタスク定義を直接編集できます。

有効にすると、Datadog Agent コンテナは、自身と同じホスト上の他のアプリケーションコンテナから出力されたトレースを収集します。

APM (アプリケーションパフォーマンスモニタリング) 接続には、Unix ドメインソケット (UDS) と、AWS インスタンスメタデータサービス (IMDS) からホスト IP アドレスを取得する TCP/IP 方式の 2 つの選択肢があります。Datadog は UDS オプションの使用を推奨しています。リソース効率が最も高く、IMDS へのアクセスも起動パラメータの変更も必要なく、どの言語でも設定方法が同じためです。

TCP/IP 方式は、以下の場合に使用します。
- UDS がサポートされていない Windows ベースの環境の場合
- Datadog Agent コンテナの `user` をデフォルトの root ユーザーから変更する場合
- セキュリティ要件により、アプリケーションコンテナで [ECS ホストボリューム][6]を使用できない場合

## トレースを受け入れるように Datadog Agent を設定 {#configure-the-datadog-agent-to-accept-traces}

{{< tabs >}}
{{% tab "Unix ドメインソケット (UDS)" %}}
### Unix ドメインソケット (UDS) {#unix-domain-socket-uds}
実行中の ECS コンテナからすべてのトレースを収集するには、[元の ECS セットアップ][1]で使用した Agent のタスク定義を以下の設定で更新します。

必要な基本設定の参考として、[datadog-agent-ecs-apm-uds.json][2]を使用します。Datadog Agent コンテナのタスク定義で、`mountPoints` と `volumes` を設定して `dd-sockets` マウントを構成します。これにより、基盤となるホストの `/var/run/datadog` のソースパスが Agent コンテナにマウントされます。

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            "image": "public.ecr.aws/datadog/agent:latest",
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
Datadog Agent は、APM と DogStatsD の通信に使用するソケットファイルを、デフォルトでそれぞれ `/var/run/datadog/apm.socket` と `/var/run/datadog/dsd.socket` に保持します。

[1]: /ja/containers/amazon_ecs/?tab=awscli#manual-setup
[2]: /ja/resources/json/datadog-agent-ecs-apm-uds.json
{{% /tab %}}
{{% tab "TCP" %}}

### TCP/IP {#tcpip}
1. 実行中の ECS コンテナからすべてのトレースを収集するには、[元の ECS セットアップ][1]で使用した Agent のタスク定義を以下の設定で更新します。

    必要な基本設定の参考として、[datadog-agent-ecs-apm.json][2]を使用します。Datadog Agent コンテナのタスク定義で、`8126` 上のホストポートとコンテナポートのマッピングをプロトコル `tcp` で構成するよう `portMappings` を設定します。

    ```json
    {
      "containerDefinitions": [
        {
          "name": "datadog-agent",
          "image": "public.ecr.aws/datadog/agent:latest",
          "cpu": 100,
          "memory": 512,
          "essential": true,
          "portMappings": [
            {
              "hostPort": 8126,
              "protocol": "tcp",
              "containerPort": 8126
            }
          ],
          (...)
        }
      ]
    }
    ```

2. **Agent v7.17 以前**の場合は、以下の環境変数を追加します。
    ```json
    "environment": [
      (...)
      {
        "name": "DD_APM_ENABLED",
        "value": "true"
      },
      {
        "name": "DD_APM_NON_LOCAL_TRAFFIC",
        "value": "true"
      }
    ]
    ```

[1]: /ja/containers/amazon_ecs/?tab=awscli#manual-setup
[2]: /ja/resources/json/datadog-agent-ecs-apm.json
{{% /tab %}}
{{< /tabs >}}


Agent のタスク定義のローカルファイルを更新している場合は、[更新したタスク定義を登録][4]します。これにより、新しいリビジョンが作成されます。その後、Datadog Agent のデーモンサービスで、この更新されたリビジョンを参照できます。

## Datadog Agent にトレースを送信するためのアプリケーションコンテナの設定 {#configure-your-application-container-to-submit-traces-to-datadog-agent}

### SDK のインストール {#install-the-sdk}
アプリケーションの言語に対応する [Datadog SDK のインストール手順][2]に従います。ECS の場合は、アプリケーションのコンテナイメージに SDK をインストールします。

### UDS 設定の指定 {#provide-the-uds-configuration}

推奨する方法は、Datadog Agent が維持する Unix ドメインソケット (UDS) 経由で通信するようアプリケーションを設定することです。代わりに TCP/IP 方式を使用する場合は、[プライベート IP アドレスの指定](#provide-the-private-ip-address-for-the-ec2-instance)に進みます。

アプリケーションのタスク定義でこれを構成するには、次の手順に従います。
- Datadog Agent で使用した `dd-sockets` と同じ方法を使用します。
- ソケットを対象にするため、環境変数 `DD_TRACE_AGENT_URL` と `DD_DOGSTATSD_URL` を指定します。

```json
{
  "family": "APM-Example",
  "containerDefinitions": [
    {
      "name": "<CONTAINER_NAME>",
      "image": "<CONTAINER_IMAGE>",
      "environment": [
        {
          "name": "DD_TRACE_AGENT_URL",
          "value": "unix:///var/run/datadog/apm.socket"
        },
        {
          "name": "DD_DOGSTATSD_URL",
          "value": "unix:///var/run/datadog/dsd.socket"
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

**注:** `DD_DOGSTATSD_URL` は、カスタム DogStatsD メトリクスまたは[ランタイムメトリクス][5]を送信する場合にのみ必要です。

デプロイ後、アプリケーションコンテナと Datadog Agent コンテナは、`/var/run/datadog` にある `sourcePath` 型のボリュームを共有し、このフォルダ内のソケットを介して通信できます。

### EC2 インスタンスのプライベート IP アドレスの指定 {#provide-the-private-ip-address-for-the-ec2-instance}
UDS を使用しない場合は、アプリケーションコンテナが実行されている基盤となる EC2 インスタンスのプライベート IP アドレスを SDK に指定します。このアドレスは、SDK エンドポイントのホスト名です。同じホスト上の Datadog Agent コンテナ (ホストポートが有効な場合) がこれらのトレースを受信します。

プライベート IP アドレスを動的に取得するには、次のいずれかの方法を使用します。

{{< tabs >}}
{{% tab "EC2 メタデータエンドポイント" %}}

[Amazon の EC2 メタデータエンドポイント (IMDSv1)][1]を使用すると、プライベート IP アドレスを取得できます。各ホストのプライベート IP アドレスを取得するには、次の URL に対して curl を実行します。

{{< code-block lang="curl" >}}
curl http://169.254.169.254/latest/meta-data/local-ipv4
{{< /code-block >}}

[インスタンスメタデータサービス (IMDSv2)][2] のバージョン 2 を使用する場合: 

{{< code-block lang="curl" >}}
TOKEN=$(curl -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
curl http://169.254.169.254/latest/meta-data/local-ipv4 -H "X-aws-ec2-metadata-token: $TOKEN"
{{< /code-block >}}

[1]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-metadata.html
[2]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
{{% /tab %}}
{{% tab "ECS コンテナメタデータファイル" %}}

[Amazon の ECS コンテナメタデータファイル][1]を使用すると、IMDS にリクエストを送信せずにプライベート IP アドレスを取得できます。各ホストのプライベート IP アドレスを取得するには、まず [Amazon ECS コンテナメタデータ][2]を有効にします。ホストで有効にすると、コンテナは `ECS_CONTAINER_METADATA_FILE` 環境変数に格納されたパスにある JSON 形式のメタデータファイルにアクセスできるようになります。

このファイルを読み取り、`HostPrivateIPv4Address` の値を IP アドレスとして使用できます。

{{< code-block lang="curl" >}}
cat $ECS_CONTAINER_METADATA_FILE | jq -r .HostPrivateIPv4Address
{{< /code-block >}}
    
[1]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/container-metadata.html#metadata-file-format
[2]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/enable-metadata.html
{{% /tab %}}
{{< /tabs >}}

トレースを送信する各アプリケーションコンテナで `DD_AGENT_HOST` 環境変数を設定し、このリクエストの結果を SDK に指定します。

### Trace Agent エンドポイントの設定 {#configure-the-trace-agent-endpoint}

ECS アプリケーションの変数を起動時に設定する場合 (Java、.NET、PHP) は、上記のいずれかの方法を使用して、SDK エンドポイントのホスト名を `DD_AGENT_HOST` 環境変数として **必ず**設定します。以下の例では IMDSv1 メタデータエンドポイントを使用していますが、必要に応じて別の方法に切り替えられます。スタートアップスクリプトをエントリポイントとして使用している場合は、この呼び出しをスクリプトに含めます。それ以外の場合は、ECS タスク定義の `entryPoint` に追加します。コンテナのエントリポイントを上書きできない場合は、[固定またはカスタムのエントリポイントを持つコンテナ](#containers-with-a-fixed-or-custom-entry-point)を参照します。

その他のサポート対象言語 (Python、JavaScript、Ruby、Go) では、アプリケーションのソースコードでホスト名を設定することもできます。

{{< programming-lang-wrapper langs="python,nodeJS,ruby,go,java,.NET,PHP" >}}

{{< programming-lang lang="python" >}}

#### 起動時の変数 {#launch-time-variable}
タスク定義の `entryPoint` を以下のように更新し、`<Python Startup Command>` を置き換えます: 

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Python Startup Command>"
]
```
Python の起動コマンドは通常 `ddtrace-run python my_app.py` ですが、[uWSGI][1] を使用する場合や [`patch_all` を使用してコードを手動で計測][2]する場合など、使用するフレームワークによって異なります。

[1]: https://ddtrace.readthedocs.io/en/stable/advanced_usage.html#uwsgi
[2]: https://ddtrace.readthedocs.io/en/stable/basic_usage.html#patch-all
{{< /programming-lang >}}

{{< programming-lang lang="nodeJS" >}}

#### 起動時の変数 {#launch-time-variable-1}
タスク定義の `entryPoint` を以下のように更新し、`<Node.js Startup Command>` を置き換えます: 

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Node.js Startup Command>"
]
```

#### コード {#code}
あるいは、SDK でホスト名を明示的に設定するようにコードを更新できます: 

```javascript
const tracer = require('dd-trace').init();
const axios = require('axios');

(async () => {
  const { data: hostname } = await axios.get('http://169.254.169.254/latest/meta-data/local-ipv4');
  tracer.setUrl(`http://${hostname}:8126`);
})();
```

{{< /programming-lang >}}

{{< programming-lang lang="ruby" >}}

#### 起動時の変数 {#launch-time-variable-2}
タスク定義の `entryPoint` を以下のように更新し、`<Ruby Startup Command>` を置き換えます: 

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Ruby Startup Command>"
]
```

#### コード {#code-1}
あるいは、SDK(ソフトウェア開発キット) がホスト名を明示的に設定するようにコードを更新することもできます。

```ruby
require 'datadog' # Use 'ddtrace' if you're using v1.x
require 'net/http'

Datadog.configure do |c|
  c.agent.host = Net::HTTP.get(URI('http://169.254.169.254/latest/meta-data/local-ipv4'))
end
```

{{< /programming-lang >}}

{{< programming-lang lang="go">}}

#### 起動時の変数 {#launch-time-variable-3}
お使いの `<Go Startup Command>` に置き換えて、タスク定義の `entryPoint` を次のように更新します:

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Go Startup Command>"
]
```

#### コード {#code-2}
あるいは、SDK がホスト名を明示的に設定するようにコードを更新することもできます。{{% tracing-go-v2 %}}

```go
package main

import (
    "net/http"
    "io/ioutil"
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
)

func main() {
    resp, err := http.Get("http://169.254.169.254/latest/meta-data/local-ipv4")
    bodyBytes, err := ioutil.ReadAll(resp.Body)
    host := string(bodyBytes)
    if err == nil {
        //set the output of the curl command to the DD_AGENT_HOST env
        os.Setenv("DD_AGENT_HOST", host)
        // tell the trace agent the host setting
        tracer.Start(tracer.WithAgentAddr(host))
        defer tracer.Stop()
    }
    //...
}
```

{{< /programming-lang >}}

{{< programming-lang lang="java" >}}

#### 起動時の変数 {#launch-time-variable-4}
お使いの `<Java Startup Command>` に置き換えて、タスク定義の `entryPoint` を次のように更新します:

```java
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Java Startup Command>"
]
```
Java の起動コマンドにはお使いの `-javaagent:/path/to/dd-java-agent.jar` を含める必要があり、その他の例については [JVM(Java 仮想マシン) への SDK の追加に関する Java トレーシングドキュメント][1] を参照します。

[1]: /ja/tracing/trace_collection/dd_libraries/java/?tab=containers#add-the-java-sdk-to-the-jvm
{{< /programming-lang >}}

{{< programming-lang lang=".NET" >}}

#### 起動時の変数 {#launch-time-variable-5}
タスク定義の `entryPoint` を次のように更新します。未設定の場合は、お使いの `APP_PATH` に置き換えます:

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); dotnet ${APP_PATH}"
]
```

{{< /programming-lang >}}

{{< programming-lang lang="PHP" >}}

#### 起動時の変数 {#launch-time-variable-6}
タスク定義の `entryPoint` を次のように更新します:

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); php-fpm -F"
]
```

#### Apache {#apache}

Apache で、VirtualHost またはサーバー設定ファイル内の `mod_php` を使用する場合は、次の例のように `PassEnv` を使用して、`DD_AGENT_HOST` と [Unified Service Tagging][1] 用の変数など、その他の環境変数を設定します:

```
PassEnv DD_AGENT_HOST
PassEnv DD_SERVICE
PassEnv DD_ENV
PassEnv DD_VERSION
```

#### PHP fpm {#php-fpm}

ini パラメータが `clear_env=on` に設定されている場合、プールワーカーファイル `www.conf` でも、ホストから環境変数を読み取るように設定する必要があります。これを使用して、次の例のように `DD_AGENT_HOST` と [Unified Service Tagging][1] 用の変数など、その他の環境変数も設定します:

```
env[DD_AGENT_HOST] = $DD_AGENT_HOST
env[DD_SERVICE] = $DD_SERVICE
env[DD_ENV] = $DD_ENV
env[DD_VERSION] = $DD_VERSION
```

[1]: https://docs.datadoghq.com/ja/getting_started/tagging/unified_service_tagging/
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

#### IMDSv2 {#imdsv2}
IMDSv2 を使用する場合、同等の `entryPoint` 設定は次のようになります。上記の例のように、`<Startup Command>` を使用する言語に応じた適切なコマンドに置き換えます。

```json
"entryPoint": [
  "sh",
  "-c",
  "export TOKEN=$(curl -X PUT \"http://169.254.169.254/latest/api/token\" -H \"X-aws-ec2-metadata-token-ttl-seconds: 21600\"); export DD_AGENT_HOST=$(curl -H \"X-aws-ec2-metadata-token: $TOKEN\" http://169.254.169.254/latest/meta-data/local-ipv4); <Startup Command>"
]
```

### 固定またはカスタムのエントリーポイントを持つコンテナ {#containers-with-a-fixed-or-custom-entry-point}

コンテナイメージの `ENTRYPOINT` が置き換えられないカスタムスクリプトを実行する場合は、次のいずれかの方法でアプリケーションを Agent に接続します。

#### UDS(Unix ドメインソケット) を使用 (推奨) {#use-uds-recommended}

[UDS](#provide-the-uds-configuration) を使用すると、SDK はソケットファイルを介して Agent に接続します。`DD_AGENT_HOST` を設定したり、コンテナのエントリーポイントを変更したりする必要はありません。アプリケーションのタスク定義で、`DD_TRACE_AGENT_URL` 環境変数と `dd-sockets` ボリュームを設定します。

#### エントリーポイントスクリプトでの `DD_AGENT_HOST` の設定 {#set-dd-agent-host-in-your-entry-point-script}

TCP(伝送制御プロトコル) を使用する場合は、イメージのエントリーポイントスクリプトに、アプリケーションの起動前に実行するプライベート IP(インターネットプロトコル) アドレスの検索処理を追加します。例: 

```shell
#!/bin/sh
export DD_AGENT_HOST=$(curl -s http://169.254.169.254/latest/meta-data/local-ipv4)

# Existing startup logic
exec "$@"
```

インスタンスで IMDSv2 が必要な場合は、最初にトークンを要求します:

```shell
TOKEN=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
export DD_AGENT_HOST=$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/local-ipv4)
```

`clear_env=on` を使用する PHP-FPM の場合は、プールワーカーファイル `www.conf` に `env[DD_AGENT_HOST] = $DD_AGENT_HOST` も設定します。

### Windows コンテナ {#windows-containers}

ECS(Amazon Elastic Container Service) で実行される Windows コンテナは、デフォルトでは EC2(Amazon Elastic Compute Cloud) インスタンスのメタデータエンドポイントに直接アクセスできません。次のいずれかの方法を使用して、EC2 のプライベート IP アドレスを `DD_AGENT_HOST` に設定します。

#### ECS コンテナメタデータファイル {#ecs-container-metadata-file}

ECS コンテナメタデータファイルは、追加のネットワーク設定なしでホストのプライベート IP アドレスを提供します。コンテナの `entryPoint` で、メタデータファイルを読み取り、`DD_AGENT_HOST` を設定します。`<Windows Startup Command>` をアプリケーションの起動コマンドに置き換えます:

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$env:DD_AGENT_HOST = (Get-Content -Path $env:ECS_CONTAINER_METADATA_FILE -Raw | ConvertFrom-Json).HostPrivateIPv4Address; <Windows Startup Command>"
]
```

 .NET Framework トレーサーを使用する IIS(Internet Information Services) アプリケーションの場合は、値を [`datadog.json` 構成ファイル][7] に書き込み、IIS を再起動します。`datadog.json` パスをアプリケーションのルートディレクトリに合わせて調整します:

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$private_ip = (Get-Content -Path $env:ECS_CONTAINER_METADATA_FILE -Raw | ConvertFrom-Json).HostPrivateIPv4Address; Set-Content -Path 'C:\\inetpub\\wwwroot\\datadog.json' -Value \"{ `\"DD_AGENT_HOST`\": `\"$private_ip`\" }\"; net stop /y was; net start w3svc; C:\\ServiceMonitor.exe w3svc"
]
```

#### 代替案: EC2 メタデータエンドポイント {#alternative-ec2-metadata-endpoint}

ECS コンテナメタデータファイルを利用できない場合は、コンテナ内にネットワークルートを設定し、EC2 メタデータエンドポイント (`169.254.169.254`) と ECS 認証情報エンドポイント (`169.254.170.2`) にアクセスできるようにします。

ブートストラップスクリプトと `DD_AGENT_HOST` の割り当てをコンテナの `entryPoint` に追加します。`<Windows Startup Command>` をアプリケーションの起動コマンドに置き換えます:

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$gateway = (Get-NetRoute | Where { $_.DestinationPrefix -eq '0.0.0.0/0' } | Sort-Object RouteMetric | Select NextHop).NextHop; $ifIndex = (Get-NetAdapter -InterfaceDescription 'Hyper-V Virtual Ethernet*' | Sort-Object | Select ifIndex).ifIndex; New-NetRoute -DestinationPrefix 169.254.170.2/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; New-NetRoute -DestinationPrefix 169.254.169.254/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; $env:DD_AGENT_HOST = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4').Content; <Windows Startup Command>"
]
```

 .NET Framework トレーサーを使用する IIS アプリケーションの場合は、値を [`datadog.json` 構成ファイル][7] に書き込み、IIS を再起動します。`datadog.json` パスをアプリケーションのルートディレクトリに合わせて調整します:

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$gateway = (Get-NetRoute | Where { $_.DestinationPrefix -eq '0.0.0.0/0' } | Sort-Object RouteMetric | Select NextHop).NextHop; $ifIndex = (Get-NetAdapter -InterfaceDescription 'Hyper-V Virtual Ethernet*' | Sort-Object | Select ifIndex).ifIndex; New-NetRoute -DestinationPrefix 169.254.170.2/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; New-NetRoute -DestinationPrefix 169.254.169.254/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; $private_ip = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4').Content; Set-Content -Path 'C:\\inetpub\\wwwroot\\datadog.json' -Value \"{ `\"DD_AGENT_HOST`\": `\"$private_ip`\" }\"; net stop /y was; net start w3svc; C:\\ServiceMonitor.exe w3svc"
]
```

あるいは、起動ロジック全体を `.ps1` ファイルに追加し、Dockerfile でそれを参照します。次の例には IIS の構成が含まれています:

```powershell
$gateway = (Get-NetRoute | Where { $_.DestinationPrefix -eq '0.0.0.0/0' } | Sort-Object RouteMetric | Select NextHop).NextHop
$ifIndex = (Get-NetAdapter -InterfaceDescription "Hyper-V Virtual Ethernet*" | Sort-Object | Select ifIndex).ifIndex
New-NetRoute -DestinationPrefix 169.254.170.2/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue
New-NetRoute -DestinationPrefix 169.254.169.254/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue
$private_ip = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4').Content
Set-Content -Path "C:\inetpub\wwwroot\datadog.json" -Value "{ `"DD_AGENT_HOST`": `"$private_ip`" }"
net stop /y was
net start w3svc
C:\ServiceMonitor.exe w3svc
```

```dockerfile
ENTRYPOINT ["powershell.exe", "C:\\app\\startup.ps1"]
```

**注記**: EC2 メタデータエンドポイントの例では IMDSv1(Instance Metadata Service version 1) を使用しています。インスタンスで IMDSv2 が必要な場合は、`Invoke-WebRequest` の呼び出しをトークンを使用するリクエストに置き換えます:

```powershell
$token = (Invoke-WebRequest -UseBasicParsing -Method PUT -Uri 'http://169.254.169.254/latest/api/token' -Headers @{'X-aws-ec2-metadata-token-ttl-seconds'='21600'}).Content
$private_ip = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4' -Headers @{'X-aws-ec2-metadata-token'=$token}).Content
```

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/container/amazon_ecs/
[2]: /ja/tracing/trace_collection/
[3]: /ja/containers/amazon_ecs/?tab=awscli#create-and-manage-the-task-definition-file
[4]: /ja/containers/amazon_ecs/?tab=awscli#register-the-task-definition
[5]: /ja/tracing/metrics/runtime_metrics
[6]: https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-properties-ecs-taskdefinition-hostvolumeproperties.html
[7]: /ja/tracing/trace_collection/library_config/dotnet-framework/#optional-configuration