---
aliases:
- /ja/cloudprem/install/docker/
description: Docker または Docker Compose を使用して、ローカルで BYOC for Logs を開始する方法を学びます。
further_reading:
- link: /byoc-logs/ingest/
  tag: ドキュメント
  text: ログ取り込みの設定
- link: /byoc-logs/configure/
  tag: ドキュメント
  text: BYOC for Logs の設定
title: Docker を使用して BYOC for Logs をローカルにインストールする
---
## 概要 {#overview}

<div class="alert alert-warning">
<strong>このインストール方法は、ローカルでの評価のみを目的としています。</strong>Docker は本番環境へのデプロイには対応していません。本番環境のワークロードには、<a href="/byoc-logs/install/">サポートされている Kubernetes プラットフォーム</a> (EKS、GKE、または AKS) に BYOC for Logs をデプロイします。
</div>

このインストールガイドでは、スタンドアロンの Docker コンテナまたは Docker Compose を使用して、Datadog BYOC (Bring Your Own Cloud) for Logs をローカルで実行する方法を説明します。以下の手順に従ってマシンに最小限の BYOC 環境をデプロイし、BYOC の機能の確認と Datadog でのログ取り込みのテストに使用します。

## 前提条件 {#prerequisites}

BYOC を開始する前に、以下が揃っていることを確認します。

- BYOC 機能が有効になっている **Datadog アカウント**。
- **API 認証情報**: [Datadog API キー][2]を用意します。
- **Docker**: [Docker][4] がマシンにインストールされ、稼働していること。
- **Docker Compose** (任意): 1 つのコマンドでセットアップするための [Docker Compose][5]。

## インストール手順 {#installation-steps}

以下のいずれかのインストール方法を選択します。

1. **スタンドアロンの Docker コンテナ**: テスト用の最小限のセットアップ
2. **Docker Compose**: 1 つのコマンドで BYOC と Datadog Agent を実行

{{< tabs >}}
{{% tab "スタンドアロンの Docker セットアップ" %}}

この方法では、最小限の BYOC セットアップに個別の Docker コンテナを使用します。

Datadog の認証情報を環境変数としてエクスポートします。

```shell
export DD_SITE="datadoghq.com"  # or your specific Datadog site
export DD_API_KEY="your_datadog_api_key"
```

### Step 1: Start BYOC {#step-1-start-byoc-logs}

データディレクトリを作成し、BYOC コンテナを起動します。

```shell
# Start BYOC
docker run -d \
  --name byoc-logs \
  -v $(pwd)/qwdata:/quickwit/qwdata \
  -e DD_SITE=${DD_SITE} \
  -e DD_API_KEY=${DD_API_KEY} \
  -p 127.0.0.1:7280:7280 \
  datadog/cloudprem run
```

### ステップ 2: Datadog Agent を起動する {#step-2-start-the-datadog-agent}

ローカルコンテナからログを収集して BYOC に送信するには、Datadog Agent を起動します。

```shell
docker run \
  --name dd-agent \
  -e DD_API_KEY=${DD_API_KEY} \
  -e DD_SITE=${DD_SITE} \
  -e DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true \
  -e DD_ENV=dev \
  -e DD_LOGS_ENABLED=true \
  -e DD_LOGS_CONFIG_LOGS_DD_URL=http://host.docker.internal:7280 \
  -e DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true \
  -e DD_CONTAINER_EXCLUDE="name:dd-agent" \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  -v /var/lib/docker/containers:/var/lib/docker/containers:ro \
  registry.datadoghq.com/agent:latest
```
{{% /tab %}}

{{% tab "Docker Compose のセットアップ" %}}

この方法では、Datadog Agent との連携を含む BYOC のセットアップを提供します。

### ステップ 1: Docker Compose ファイルを作成する {#step-1-create-the-docker-compose-file}

作業ディレクトリに `docker-compose.yml` ファイルを作成します:

```yaml
services:
  byoc-logs:
    image: datadog/cloudprem:edge
    command: ["run"]
    ports:
      - "127.0.0.1:7280:7280"
    environment:
      - DD_SITE=${DD_SITE:-datadoghq.com}
      - DD_API_KEY=${DD_API_KEY}
    volumes:
      - ./qwdata:/quickwit/qwdata
    restart: unless-stopped

  datadog-agent:
    image: registry.datadoghq.com/agent:latest
    environment:
      - DD_API_KEY=${DD_API_KEY}
      - DD_SITE=${DD_SITE:-datadoghq.com}
      - DD_DOGSTATSD_NON_LOCAL_TRAFFIC=true
      - DD_LOGS_ENABLED=true
      - DD_LOGS_CONFIG_LOGS_DD_URL=http://byoc-logs:7280
      - DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL=true
      - DD_LOGS_CONFIG_EXPECTED_TAGS_DURATION=100000
      - DD_CONTAINER_EXCLUDE="name:datadog-agent"
      - DD_ENV=dev
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - /proc/:/host/proc/:ro
      - /sys/fs/cgroup/:/host/sys/fs/cgroup:ro
      - /var/lib/docker/containers:/var/lib/docker/containers:ro
    depends_on:
      byoc-logs:
        condition: service_healthy
    restart: unless-stopped
```

Docker Compose のセットアップ:
1. BYOC を起動し、正常な状態になるまで待機します。
2. コンテナログを収集するために Datadog Agent を起動します。

### ステップ 2: 環境変数を設定する {#step-2-set-environment-variables}

同じディレクトリに `.env` ファイルを作成します:

```shell
DD_SITE=datadoghq.com
DD_API_KEY=your_datadog_api_key
```

### ステップ 3: docker compose を起動する {#step-3-start-docker-compose}

```shell
docker compose up -d
```
{{% /tab %}}
{{< /tabs >}}

## 次のステップ {#next-steps}

いずれかの方法で BYOC を起動した後、インストールした環境が正常に動作していることを確認します:

### BYOC のステータスを確認する {#check-byoc-logs-status}

**BYOC の稼働を確認**:

```shell
curl http://localhost:7280/api/v1/version
```

バージョン情報を含む応答が表示されます。

### ログを送信する {#send-a-log}

ターミナルで API を使用して、ローカルの BYOC インスタンスに「Hello World」ログエントリを直接送信します:

```shell
curl -X POST "http://localhost:7280/api/v2/logs" \
  -H "Content-Type: application/json" \
  -H "DD-API-KEY: ${DD_API_KEY}" \
  -d '[
    {
      "message": "Hello world from BYOC",
      "level": "info",
      "service": "demo"
    }
  ]'
```

### [Log Explorer](ログエクスプローラー) からローカルログを検索する {#search-your-local-logs-from-the-log-explorer}

BYOC が実行中であることを確認します。[Log Explorer] で BYOC インデックスを選択して、ログを検索および分析します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[4]: https://docs.docker.com/get-docker/
[5]: https://docs.docker.com/compose/install/