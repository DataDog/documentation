---
aliases:
- /ja/security/cloud_security_management/setup/fargate
- /ja/security/cloud_security_management/setup/serverless
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/threat-detection-fargate/
  tag: ブログ
  text: Datadog Cloud Security を使用して、AWS Fargate ECS および EKS 環境のリアルタイム脅威検出を実現する
title: Datadog Security を使用するための AWS Fargate 構成ガイド
---
このガイドでは、AWS Fargate で [Cloud Security][3]、[Software Composition Analysis (SCA)][22]、[Threat Detection and Protection (AAP)][4]、および [Cloud SIEM][5] を構成する方法を説明します。

{{< img src="security/datadog_security_coverage_aws_fargate2.png" alt="AWS Fargate で Cloud Security、AAP、Cloud SIEM がどのように構成されるかを示すフローチャート" width="90%">}}

## AWS Fargate のフルスタックカバレッジ {#full-stack-coverage-for-aws-fargate}

Datadog Security は、AWS Fargate に多層的な可視性を提供します。以下の表に示すように、これらの製品を組み合わせて使用することでフルスタックカバレッジを実現できます。

### Fargate アセット {#fargate-assets}

<table>
    <thead>
    <th>アセット</th>
    <th>監視可能性</th>
    <th>脆弱性と誤構成の修復</th>
    <th>脅威の検出と対応</th>
    </thead>
    <tr>
    </tr>
    <tr>
        <td>Fargate アプリケーション</td>
        <td>Application Performance Monitoring</td>
        <td>Software Composition Analysis (SCA) および Code Security</td>
        <td>AAP - 脅威の検出と保護</td>
    </tr>
    <tr>
        <td>Fargate インフラストラクチャー</td>
        <td>Infrastructure Monitoring</td>
        <td>Cloud Security</td>
        <td>Workload Protection</td>
    </tr>
</table>

### Fargate 関連リソース {#fargate-related-resources}

<table>
    <thead>
    <th>アセット</th>
    <th>監視可能性</th>
    <th>脆弱性と誤構成の修復</th>
    <th>脅威の検出と対応</th>
    </thead>
    <tr>
        <td>AWS IAM ロールおよびポリシー</td>
        <td>Log Management</td>
        <td>Cloud Security</td>
        <td>Cloud SIEM</td>
    </tr>
    <tr>
        <td>AWS データベース</td>
        <td>Log Management</td>
        <td>Cloud Security</td>
        <td>Cloud SIEM</td>
    </tr>
    <tr>
        <td>AWS S3 バケット</td>
        <td>Log Management</td>
        <td>Cloud Security</td>
        <td>Cloud SIEM</td>
    </tr>
</table>

## Cloud Security {#cloud-security}

### 前提条件 {#prerequisites}

- AWS アカウントに対して Datadog AWS インテグレーションがインストールされ、構成されていること
- AWS マネジメントコンソールへのアクセス権
- AWS Fargate ECS または EKS のワークロード

<div class="alert alert-info">パフォーマンスと信頼性に関する詳細なインサイトについては、Datadogでは Cloud Security を使用した Infrastructure Monitoring の有効化を推奨しています。</div>

### 画像 {#images}

* `cws-instrumentation-init`: `public.ecr.aws/datadog/cws-instrumentation:latest`
* `datadog-agent`: `public.ecr.aws/datadog/agent:latest`

### インストール {#installation}

{{< tabs >}}
{{% tab "Amazon ECS" %}}

#### AWS コンソール {#aws-console}

1. [AWS マネジメントコンソール][6]にサインインします。
2. ECS セクションに移動します。
3. 左側のメニューで**タスク定義**を選択し、**JSON で新規タスク定義を作成する**を選択します。または、既存の Fargate タスク定義を選択します。
4. 新しいタスク定義を作成するには、JSON 定義を使用するか、[AWS CLI メソッド](#aws-cli)を使用します。
5. **作成**をクリックしてタスク定義を作成します。

#### AWS CLI {#aws-cli}

1. [datadog-agent-cws-ecs-fargate.json][7] をダウンロードします。
{{< code-block lang="json" filename="datadog-agent-cws-ecs-fargate.json" collapsible="true" >}}
{
    "family": "<YOUR_TASK_NAME>",
    "cpu": "256",
    "memory": "512",
    "networkMode": "awsvpc",
    "pidMode": "task",
    "requiresCompatibilities": [
        "FARGATE"
    ],
    "containerDefinitions": [
        {
            "name": "cws-instrumentation-init",
            "image": "public.ecr.aws/datadog/cws-instrumentation:latest",
            "essential": false,
            "user": "0",
            "command": [
                "/cws-instrumentation",
                "setup",
                "--cws-volume-mount",
                "/cws-instrumentation-volume"
            ],
            "mountPoints": [
                {
                    "sourceVolume": "cws-instrumentation-volume",
                    "containerPath": "/cws-instrumentation-volume",
                    "readOnly": false
                }
            ]
        },
        {
            "name": "datadog-agent",
            "image": "public.ecr.aws/datadog/agent:latest",
            "essential": true,
            "environment": [
                {
                    "name": "DD_API_KEY",
                    "value": "<DD_API_KEY>"
                },
                {
                    "name": "DD_SITE",
                    "value": "datadoghq.com"
                },
                {
                    "name": "ECS_FARGATE",
                    "value": "true"
                },
                {
                    "name": "DD_RUNTIME_SECURITY_CONFIG_ENABLED",
                    "value": "true"
                },
                {
                    "name": "DD_RUNTIME_SECURITY_CONFIG_EBPFLESS_ENABLED",
                    "value": "true"
                }
            ],
            "healthCheck": {
                "command": [
                    "CMD-SHELL",
                    "/probe.sh"
                ],
                "interval": 30,
                "timeout": 5,
                "retries": 2,
                "startPeriod": 60
            }
        },
        {
            "name": "<YOUR_APP_NAME>",
            "image": "<YOUR_APP_IMAGE>",
            "entryPoint": [
                "/cws-instrumentation-volume/cws-instrumentation",
                "trace",
                "--",
                "<ENTRYPOINT>"
            ],
            "mountPoints": [
                {
                    "sourceVolume": "cws-instrumentation-volume",
                    "containerPath": "/cws-instrumentation-volume",
                    "readOnly": true
                }
            ],
            "linuxParameters": {
                "capabilities": {
                    "add": [
                        "SYS_PTRACE"
                    ]
                }
            },
            "dependsOn": [
                {
                    "containerName": "datadog-agent",
                    "condition": "HEALTHY"
                },
                {
                    "containerName": "cws-instrumentation-init",
                    "condition": "SUCCESS"
                }
            ]
        }
    ],
    "volumes": [
        {
            "name": "cws-instrumentation-volume"
        }
    ]
}
{{< /code-block >}}

2. JSON ファイルの以下の項目を更新します。
    - `TASK_NAME`
    - `DD_API_KEY`
    - `DD_SITE`
    - `YOUR_APP_NAME`
    - `YOUR_APP_IMAGE`
    - `ENTRYPOINT`

    以下のコマンドを使用して、ワークロードのエントリポイントを見つけることができます。

    ```shell
    docker inspect <YOUR_APP_IMAGE> -f '{{json .Config.Entrypoint}}'
    ```

    or

    ```shell
    docker inspect <YOUR_APP_IMAGE> -f '{{json .Config.Cmd}}'
    ```

    **Note**: The environment variable `ECS_FARGATE` is already set to "true".

3. タスク定義に他のアプリケーションコンテナを追加します。インテグレーションメトリクスの収集の詳細については、[ECS Fargate のインテグレーションセットアップ][8]を参照してください。
4. 次のコマンドを実行して ECS タスク定義を登録します。

{{< code-block lang="shell" collapsible="true" >}}
aws ecs register-task-definition --cli-input-json file://<PATH_TO_FILE>/datadog-agent-ecs-fargate.json
{{< /code-block >}}

#### Datadog Cloud Security {#datadog-cloud-security}
1. Datadog で、[Cloud Security > Setup > Cloud Integrations > AWS][9] に移動します。
2. Amazon ECR リポジトリをホストする AWS アカウントで [Agentless スキャン][10]を有効にして、Vulnerability Management を有効にします。

[6]: /ja/integrations/eks_fargate/?tab=manual#amazon-eks-fargate-rbac
[7]: /ja/resources/json/datadog-agent-cws-ecs-fargate.json
[8]: /ja/integrations/faq/integration-setup-ecs-fargate/?tab=rediswebui
[9]: https://app.datadoghq.com/security/configuration/csm/setup?active_steps=cloud-accounts&active_sub_step=aws&vuln_container_enabled=true&vuln_host_enabled=true&vuln_lambda_enabled=true
[10]: /ja/security/cloud_security_management/setup/agentless_scanning/enable/


{{% /tab %}}

{{% tab "Amazon EKS" %}}

AWS Fargate ポッドからデータを収集するには、Agent をアプリケーションポッドのサイドカーとして実行し、ロールベースのアクセス制御 (RBAC) ルールを設定する必要があります。

<div class="alert alert-info">Agent がサイドカーとして実行されている場合、同じ Pod 上のコンテナとしか通信できません。監視するすべての Pod に対して Agent を実行します。</div>

#### RBAC ルールの設定 {#set-up-rbac-rules}

Agent をサイドカーとしてデプロイする前に、以下の [Agent RBAC デプロイメント手順][6]を使用します。

#### Agent をサイドカーとしてデプロイする {#deploy-the-agent-as-a-sidecar}

次のマニフェストは、Workload Protection を有効にして Datadog Agent をサイドカーとしてアプリケーションをデプロイするために必要な最小構成を表しています。

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
 name: "<APPLICATION_NAME>"
 namespace: default
spec:
 replicas: 1
 selector:
   matchLabels:
     app: "<APPLICATION_NAME>"
 template:
   metadata:
     labels:
       app: "<APPLICATION_NAME>"
     name: "<POD_NAME>"
   spec:
     initContainers:
     - name: cws-instrumentation-init
       image: public.ecr.aws/datadog/cws-instrumentation:latest
       command:
         - "/cws-instrumentation"
         - "setup"
         - "--cws-volume-mount"
         - "/cws-instrumentation-volume"
       volumeMounts:
         - name: cws-instrumentation-volume
           mountPath: "/cws-instrumentation-volume"
       securityContext:
         runAsUser: 0
     containers:
     - name: "<YOUR_APP_NAME>"
       image: "<YOUR_APP_IMAGE>"
       command:
         - "/cws-instrumentation-volume/cws-instrumentation"
         - "trace"
         - "--"
         - "<ENTRYPOINT>"
       volumeMounts:
         - name: cws-instrumentation-volume
           mountPath: "/cws-instrumentation-volume"
           readOnly: true
     - name: datadog-agent
       image: public.ecr.aws/datadog/agent:latest
       env:
         - name: DD_API_KEY
           value: "<DD_API_KEY>"
         - name: DD_RUNTIME_SECURITY_CONFIG_ENABLED
           value: "true"
         - name: DD_RUNTIME_SECURITY_CONFIG_EBPFLESS_ENABLED
           value: "true"
         - name: DD_EKS_FARGATE
           value: "true"
         - name: DD_CLUSTER_NAME
           value: "<CLUSTER_NAME>"
         - name: DD_KUBERNETES_KUBELET_NODENAME
           valueFrom:
             fieldRef:
               apiVersion: v1
               fieldPath: spec.nodeName
     volumes:
       - name: cws-instrumentation-volume
     serviceAccountName: datadog-agent
     shareProcessNamespace: true
```

[6]: /ja/integrations/eks_fargate/?tab=manual#amazon-eks-fargate-rbac

{{% /tab %}}
{{< /tabs >}}

### Agent が Cloud Security にイベントを送信していることを確認する {#verify-that-the-agent-is-sending-events-to-cloud-security}

AWS Fargate ECS または EKS で Cloud Security を有効にすると、Agent は Datadog に Agent イベントを送信し、デフォルトのルールセットが正常にデプロイされたことを確認します。Agent イベントを表示するには、Datadog の [Agent Events][9] ページに移動し、`@agent.rule_id:ruleset_loaded` を検索します。

<div class="alert alert-info">AWS Fargate セキュリティシグナルを手動でトリガーすることで、Agent が Cloud Security にイベントを送信していることを確認することもできます。</div>

タスク定義で、"workload" コンテナを以下のように置き換えます。

{{< code-block lang="yaml" collapsible="true" >}}
            "name": "cws-signal-test",
            "image": "ubuntu:latest",
            "entryPoint": [
                "/cws-instrumentation-volume/cws-instrumentation",
                "trace",
                "--verbose",
                "--",
                "/usr/bin/bash",
                "-c",
                "apt update;apt install -y curl; while true; do curl https://google.com; sleep 5; done"
            ],
{{< /code-block >}}

## App and API Protection {#app-and-api-protection}

### 前提条件 {#prerequisites-1}

- Datadog Agent が、アプリケーションのオペレーティングシステムやコンテナ、クラウド、仮想環境にインストールされ構成されていること
- アプリケーションまたはサービスに Datadog APM が構成されていること

<div class="alert alert-info"> パフォーマンスと信頼性に関する詳細なインサイトについては、Datadog では App and API Protection を使用した Application Performance Monitoring の有効化を推奨しています。</div>

### インストール {#installation-1}

#### Software Composition Analysis (SCA) {#software-composition-analysis-sca}
[Software Composition Analysis (SCA)][22] は Fargate で動作します。[従来のホストで実行されるアプリケーションのインストール手順][23]に従います。

#### 脅威の検出と保護 {#threat-detection-and-protection}

ステップごとの手順については、以下の記事を参照してください。

- [Java][10]
- [.NET][11]
- [Go][12]
- [Ruby][13]
- [Node.js][14]
- [Python][15]

#### Code Security {#code-security}

ステップごとの手順については、以下の記事を参照してください。

- [Java][18]
- [.NET][19]
- [Node.js][20]

## Cloud SIEM {#cloud-siem}

### 前提条件 {#prerequisites-2}

- [ログの取り込み][21]は、ソースからログを収集するように構成されています。

### インストール {#installation-2}

ステップごとの手順については、[Cloud SIEM のための AWS 構成ガイド][17]を参照してください。

#### AWS CloudTrail ログ記録を有効にする {#enable-aws-cloudtrail-logging}

{{% cloud-siem-aws-cloudtrail-enable %}}

#### AWS CloudTrail ログを Datadog に送信する {#send-aws-cloudtrail-logs-to-datadog}

{{% cloud-siem-aws-cloudtrail-send-logs %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/ecs_fargate/
[2]: /ja/integrations/eks_fargate/
[3]: /ja/security/cloud_security_management/
[4]: /ja/security/application_security/
[5]: /ja/security/cloud_siem/
[6]: /ja/integrations/eks_fargate/#amazon-eks-fargate-rbac
[7]: /ja/resources/json/datadog-agent-cws-ecs-fargate.json
[8]: /ja/integrations/faq/integration-setup-ecs-fargate/?tab=rediswebui
[9]: https://app.datadoghq.com/security/agent-events
[10]: /ja/security/application_security/setup/java/aws-fargate
[11]: /ja/security/application_security/setup/dotnet/aws-fargate
[12]: /ja/security/application_security/setup/aws/fargate
[13]: /ja/security/application_security/setup/ruby/aws-fargate
[14]: /ja/security/application_security/setup/nodejs/aws-fargate
[15]: /ja/security/application_security/setup/python/aws-fargate
[16]: /ja/security/application_security/
[17]: /ja/security/cloud_siem/guide/aws-config-guide-for-cloud-siem/
[18]: /ja/security/code_security/iast/setup/java/
[19]: /ja/security/code_security/iast/setup/dotnet/
[20]: /ja/security/code_security/iast/setup/nodejs/
[21]: https://app.datadoghq.com/security/configuration/siem/setup
[22]: /ja/security/code_security/software_composition_analysis/
[23]: /ja/security/code_security/software_composition_analysis/