---
description: Docker または Helm を使用して、自身でデプロイおよび管理するスタンドアロンのプライベートアクションランナーをインストール、接続、管理、更新します。
disable_toc: false
further_reading:
- link: /actions/private_actions/
  tag: ドキュメント
  text: プライベートアクションの概要
- link: /actions/connections
  tag: ドキュメント
  text: 接続
title: スタンドアロンのプライベートアクションランナーのセットアップ
---
## 概要 {#overview}

スタンドアロンのプライベートアクションランナーは、Docker または Helm を使用して Datadog Agent とは独立してインストールおよび管理できる専用コンテナです。スタンドアロンのプライベートアクションランナーはサポート対象ですがメンテナンスモードにあり、セキュリティと安定性に関するアップデートは引き続き提供されるものの、新機能の追加は予定されていません。

ランナーのセットアップは 3 つのステップで行います。

1. [**インストール**](#install-the-runner): Docker、Docker Compose、または Kubernetes を使用してランナーをインストールします。
1. [**接続**](#connect-the-runner): 接続を使用してランナーを Datadog に接続します。
1. [**更新**](#update-the-runner): 新しいバージョンがリリースされたらランナーを更新します。

スタンドアロンランナーには常に **所有者** があり、以下のどちらの方法で作成しても、[Connections][2] による認可を受けた作成者のランナーとして登録されます。

## 前提条件 {#prerequisites}

- Docker、または Kubernetes クラスター。
- `https://` にある Datadog へのネットワークアクセス{{< region-param key=dd_site >}}` and `https://config.{{< region-param key=dd_site >}}`.

## ランナーのインストール {#install-the-runner}

1. Datadog で [**Action Catalog > Private Action Runners**][3] に移動し、[**New Private Action Runner**](新しいプライベートアクションランナー) をクリックします。
1. ランナーの名前を入力し、許可するアクションを選択します。
1. ホスト上に、ランナーが設定を保存するためのディレクトリを作成します(例: `./config`)。
1. コンテナプラットフォームの手順に従って、ランナーをデプロイします。

{{< tabs >}}
{{% tab "Docker" %}}

1. [**Docker**] をクリックします。
1. ホスト上で提供された `docker run` コマンドを実行し、`./config` をランナー設定用に作成したディレクトリへのパスに置き換えます。

**注**: エラー `DATADOG TRACER DIAGNOSTIC - Agent Error: connect ECONNREFUSED` は無視しても問題ありません。

{{% /tab %}}
{{% tab "Docker Compose" %}}

1. [**Docker Compose**] をクリックします。
1. `docker-compose.yaml` ファイルを作成して提供された YAML を追加するか、既存の Docker Compose ファイルに `runner` スタンザを追加します。
1. `./config` を、ランナー設定用に作成したディレクトリへのパスに置き換えます。
1. `docker compose up -d`を実行します。

**注**: エラー `DATADOG TRACER DIAGNOSTIC - Agent Error: connect ECONNREFUSED` は無視しても問題ありません。

{{% /tab %}}
{{% tab "Kubernetes (Helm)" %}}

1. [**Kubernetes**] をクリックします。
1. `kubectl` と `helm` がインストールされていること、およびクラスター内に Kubernetes リソースを作成するための十分な権限があることを確認します。
1. アプリ内の指示に従って、ランナーの登録、設定の生成、Private Action Runner Helm リポジトリの追加、およびチャートのインストールを行います。
1. `kubectl get pods -w` を実行し、プライベートアクションランナーのポッドのステータスが [**Ready**](準備完了) になることを確認します。

{{% /tab %}}
{{< /tabs >}}

## 代替手段: プログラムによるインストール {#alternative-programmatic-installation}

上記の UI ベースのセットアップの代替として、API キーとアプリケーションキーを使用して、スタンドアロンランナーをプログラムで登録および設定できます。このアプローチは、自動デプロイ、CI/CD (継続的インテグレーションと継続的デリバリー) パイプライン、および IaC (Infrastructure as Code) ワークフローに適しています。UI ベースのセットアップと同様に、この方法でも常に所有者が設定されたランナーが作成されます。`--with-api-key` フラグの名前とは異なり、この方法でもアプリケーションキーが必要です。ランナーは両方の認証情報を使用して自身を登録し、アプリケーションキーの所有者をランナーの Editor に設定します。

プログラムでランナーをセットアップするには: 

1. Datadog の API キーとアプリケーションキーを、`DD_API_KEY` と `DD_APP_KEY` の環境変数で指定します。
1. `--with-api-key` フラグをランナーコンテナに渡します。
1. 以下の例の `<DATADOG_SITE>` を、お使いの Datadog サイトに置き換えます: {{< region-param key=dd_site code="true" >}}.

{{< tabs >}}
{{% tab "Docker" %}}

```bash
export DD_API_KEY="<YOUR_API_KEY>"
export DD_APP_KEY="<YOUR_APP_KEY>"

docker run -d \
  -e DD_BASE_URL=https://<DATADOG_SITE> \
  -e DD_PRIVATE_RUNNER_CONFIG_DIR=/etc/dd-action-runner/config \
  -e DD_API_KEY="$DD_API_KEY" \
  -e DD_APP_KEY="$DD_APP_KEY" \
  -e RUNNER_NAME=<YOUR_RUNNER_NAME> \
  -v ./config:/etc/dd-action-runner/config \
  gcr.io/datadoghq/private-action-runner:v{{< private-action-runner-version "private-action-runner" >}} \
  --with-api-key
```

{{% /tab %}}
{{% tab "Docker Compose" %}}

```yaml
services:
  private-runner:
    image: gcr.io/datadoghq/private-action-runner:v{{< private-action-runner-version "private-action-runner" >}}
    command: ["--with-api-key"]
    environment:
      DD_API_KEY: ${DD_API_KEY}
      DD_APP_KEY: ${DD_APP_KEY}
      DD_BASE_URL: https://<DATADOG_SITE>
      DD_PRIVATE_RUNNER_CONFIG_DIR: /etc/dd-action-runner/config
      RUNNER_NAME: my-compose-runner
    volumes:
      - "./config:/etc/dd-action-runner/config"
```

以下で実行します: 

```bash
export DD_API_KEY="<YOUR_API_KEY>"
export DD_APP_KEY="<YOUR_APP_KEY>"
docker compose up -d
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

ランナー構成を生成します: 

```bash
export DD_API_KEY="<YOUR_API_KEY>"
export DD_APP_KEY="<YOUR_APP_KEY>"

docker run \
  -e DD_BASE_URL=https://<DATADOG_SITE> \
  -e DD_PRIVATE_RUNNER_CONFIG_DIR=/etc/dd-action-runner/config \
  -e DD_API_KEY="$DD_API_KEY" \
  -e DD_APP_KEY="$DD_APP_KEY" \
  -e RUNNER_NAME="my-runner" \
  -v ./config:/etc/dd-action-runner/config \
  gcr.io/datadoghq/private-action-runner:v{{< private-action-runner-version "private-action-runner" >}} \
  --with-api-key --enroll -f helm-values > values.yaml
```

Helm チャートをデプロイします: 

```bash
helm upgrade --install <RELEASE_NAME> datadog/private-action-runner -f values.yaml
```

{{% /tab %}}
{{< /tabs >}}

ランナーに [**Ready to use**](使用可能) と表示されたら、そのランナー用の接続を作成するか、[**Private Action Runners**] ページでランナーを確認します。

## カスタム CA (認証局) 証明書 {#custom-ca-certificates}

組織が HTTP エンドポイントや Jenkins などの内部サービスに証明書を発行するためにカスタム認証局 (CA) を使用している場合、スタンドアロンのプライベートアクションランナーがその CA を信頼するように構成できます。以下の例では、`<DATADOG_SITE>` をお使いの Datadog サイトに置き換えます: {{< region-param key=dd_site code="true" >}}.

{{< tabs >}}
{{% tab "Docker" %}}

`SSL_CERT_DIR` 環境変数と証明書をマウントする設定を `docker run` コマンドに追加し、`<PATH_TO_YOUR_CA_CERTIFICATE>` を CA 証明書ファイルのパスに置き換えます: 

{{< highlight bash "hl_lines=7 9" >}}
docker run -d \
  -e DD_BASE_URL=https://<DATADOG_SITE> \
  -e DD_PRIVATE_RUNNER_CONFIG_DIR=/etc/dd-action-runner/config \
  -e DD_API_KEY="$DD_API_KEY" \
  -e DD_APP_KEY="$DD_APP_KEY" \
  -e RUNNER_NAME=<YOUR_RUNNER_NAME> \
  -e SSL_CERT_DIR=/etc/dd-action-runner/config/ca-certificates \
  -v ./config:/etc/dd-action-runner/config \
  -v <PATH_TO_YOUR_CA_CERTIFICATE>:/etc/dd-action-runner/config/ca-certificates/ca.crt \
  gcr.io/datadoghq/private-action-runner:v{{< private-action-runner-version "private-action-runner" >}} \
  --with-api-key
{{< /highlight >}}

{{% /tab %}}
{{% tab "Docker Compose" %}}

`docker-compose.yaml` ファイルに `SSL_CERT_DIR` 環境変数と証明書をマウントする設定を追加し、`<PATH_TO_YOUR_CA_CERTIFICATE>` を CA 証明書ファイルのパスに置き換えます: 

```yaml
services:
  private-runner:
    environment:
      SSL_CERT_DIR: /etc/dd-action-runner/config/ca-certificates
    volumes:
      - "<PATH_TO_YOUR_CA_CERTIFICATE>:/etc/dd-action-runner/config/ca-certificates/ca.crt"
```

{{% /tab %}}
{{% tab "Kubernetes" %}}

1. CA 証明書を含む ConfigMap を作成します: 

   ```bash
   kubectl create configmap my-ca-cert --from-file=ca.crt=./my-custom-ca.pem
   ```

1. Helm の `values.yaml` ファイルで、ConfigMap を参照します: 

   ```yaml
   runner:
     customCaCert:
       configMapName: my-ca-cert
   ```

1. 更新された値を適用します: 

   ```bash
   helm upgrade --install <RELEASE_NAME> datadog/private-action-runner -f values.yaml
   ```

{{% /tab %}}
{{< /tabs >}}

## ランナーの接続 {#connect-the-runner}

スタンドアロンランナーは常に所有者が設定されており、Connections の認可モデルを使用します。接続はサービスの資格情報を参照し、それらをランナーとペアリングします。接続を作成してランナーとペアリングする方法については、[Connections][2] を参照してください。ランナー自体の権限の仕組みについては、[Manage access to owned runners][4] を参照してください。

## ランナーの管理 {#manage-the-runner}

### 接続の編集またはランナーの削除 {#edit-connections-or-delete-a-runner}

Action Catalog の [**Private Action Runner**](プライベートアクションランナー) ページでは、すべてのプライベートランナーと、それぞれを使用するワークフローやアプリを確認できます。ランナーの接続を編集するには、[**View Details**](詳細を表示) をクリックします。ゴミ箱アイコンをクリックして、ランナーを削除します。

### 許可リストの変更 {#change-the-allowlist}

スタンドアロンランナーの許可リストを編集するには、ランナー環境内の `config.yaml` ファイルの `actionsAllowlist` セクションを編集してから、コンテナまたはデプロイメントを再起動してランナーを再起動します。

## ランナーの更新 {#update-the-runner}

ランナーのインストール方法に一致するタブを選択します。現在の `v{{< private-action-runner-version "private-action-runner" >}}` バージョンを使用し、ハードコードされたタグは使用しないでください。

{{< tabs >}}
{{% tab "Docker" %}}

コンテナの現在の ID を確認します: 

```bash
docker ps
```

コンテナを停止します: 

```bash
docker stop <id>
```

[最新のイメージ][101] を使用して新しいコンテナを起動します。環境変数は不要で、すべて `config/config.yaml` ファイルで構成されています。

```bash
docker run -d \
  -e DD_PRIVATE_RUNNER_CONFIG_DIR=/etc/dd-action-runner/config \
  -v ./config:/etc/dd-action-runner/config \
  gcr.io/datadoghq/private-action-runner:v{{< private-action-runner-version "private-action-runner" >}}
```

新しいバージョンが動作していることを確認したら、古いコンテナを削除します: 

```bash
docker rm <id>
```

[101]: https://api.datadoghq.com/api/v2/on-prem-management-service/runner/latest-image

{{% /tab %}}
{{% tab "Docker Compose" %}}

`docker-compose.yaml` ファイルが含まれるディレクトリに移動し、イメージのバージョンを更新します: 

```yaml
services:
  private-actions-runner:
    image: gcr.io/datadoghq/private-action-runner:v{{< private-action-runner-version "private-action-runner" >}}
```

コンテナを再度起動します: 

```bash
docker compose up -d
```

{{% /tab %}}
{{% tab "Helm" %}}

Helm を使用したアップグレードには 2 つのオプションがあります: 

1. **(推奨)** 最新バージョンのランナーを使用するようにチャートをアップグレードします。チャートに変更がある可能性があるため、[変更履歴][101] を確認してください。
1. チャートをアップグレードせずに、ランナーのみをアップグレードします。

**チャートのアップグレード (推奨):**

```bash
helm repo update
helm upgrade <RELEASE_NAME> datadog/private-action-runner -f ./values.yaml
```

**ランナーのみのアップグレード:**[チャートの values ファイル][102] の値を使用して、`common.image.tag` キーの下の `values.yaml` にランナーのバージョンを指定します: 

```yaml
common:
  image:
    tag: v{{< private-action-runner-version "private-action-runner" >}}
```

次に、以下を実行します: 

```bash
helm upgrade <RELEASE_NAME> datadog/private-action-runner -f ./values.yaml
```

[101]: https://github.com/DataDog/helm-charts/blob/main/charts/private-action-runner/CHANGELOG.md
[102]: https://github.com/DataDog/helm-charts/blob/main/charts/private-action-runner/values.yaml

{{% /tab %}}
{{< /tabs >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/private_actions/set_up_agent_based/
[2]: /ja/actions/connections/
[3]: https://app.datadoghq.com/actions/private-action-runners
[4]: /ja/actions/private_actions/enroll_runner/#manage-access-to-owned-runners