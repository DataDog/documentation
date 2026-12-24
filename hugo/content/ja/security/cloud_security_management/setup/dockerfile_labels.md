---
description: Datadog がコンテナイメージの脆弱性を、そのイメージをビルドしたリポジトリと Dockerfile まで追跡できるように、Dockerfile
  にイメージソースラベルを追加します。
further_reading:
- link: /security/cloud_security_management/vulnerabilities
  tag: ドキュメント
  text: クラウドセキュリティの脆弱性
- link: /security/cloud_security_management/setup/ci_cd
  tag: ドキュメント
  text: CI/CD におけるコンテナイメージスキャン
- link: /integrations/guide/source-code-integration
  tag: ドキュメント
  text: Datadog Source Code Integration
- link: /integrations/github/
  tag: ドキュメント
  text: GitHub 統合
title: コンテナイメージと Dockerfile のリンク
---
## 概要 {#overview}

Datadog は、実行中のコンテナイメージで脆弱性を検出すると、その脆弱性をイメージをビルドしたリポジトリと Dockerfile まで追跡できます。このリンクを作成するために、Datadog はイメージメタデータからイメージソースラベルを読み取ります。

イメージソースラベルを設定すると、Datadog は次のことができます。
- [Container Image Vulnerabilities](コンテナイメージの脆弱性) パネルに Dockerfile のプレビューを表示する
- ソースベースの修復を有効にし、問題の原因となったファイルで問題を修正できるようにする

## イメージソースラベル {#image-source-labels}

Datadogは以下のラベルを使用します。

| ラベル | 値 | 例 |
|-------|-------|---------|
| `org.opencontainers.image.source` | リポジトリのURL | `https://github.com/org/repo` |
| `com.datadoghq.image.source_path` | リポジトリのルートから Dockerfile への相対パス | `docker/api/Dockerfile` |

`org.opencontainers.image.source` は標準の [OCI(Open Container Initiative) イメージアノテーション][3]です。`com.datadoghq.image.source_path` は、OCI 仕様にイメージをビルドした Dockerfile のフィールドが定義されていないため、Datadog 固有のものです。

Datadog は、以下のオプションラベルもサポートしています。

- `org.opencontainers.image.revision` (オプション): イメージのビルドに使用したコミット SHA(Secure Hash Algorithm)。これにより、Dockerfile へのリンクがイメージをビルドしたコミットに固定されます。これがない場合、Datadog はリポジトリのデフォルトブランチにある Dockerfile にリンクします。
- `org.opencontainers.image.base.name`(オプション): ベースイメージ名。例: `ubuntu:22.04`。Datadog はこれを使用して、ベースイメージの修正案を改善します。
- `org.opencontainers.image.base.digest`(オプション): ベースイメージのダイジェスト。

## ラベル付け方法の選択 {#choose-a-labeling-method}

| 方法 | 推奨される用途 |
|--------|----------|
| [Datadog プルリクエスト](#add-labels-with-datadog-pull-requests) | GitHub リポジトリ。Datadog は Dockerfile を検出し、ラベルを追加するプルリクエストを作成します。CI/CD の変更は不要です。|
| [ビルド時ラベル](#add-labels-at-build-time) | 任意の Git プロバイダー。Dockerfile またはビルドコマンドで、コミットリビジョンを含むラベルを設定します。|

両方の方法を組み合わせることも可能です。例えば、Datadog のプルリクエストをマージしてソースラベルを追加し、その後 CI ビルドで `org.opencontainers.image.revision` を追加します。

## Datadog プルリクエストによるラベルの追加 {#add-labels-with-datadog-pull-requests}

Datadog は GitHub リポジトリをスキャンして Dockerfile を検出し、イメージソースラベルを追加するプルリクエストを作成できます。Datadog プルリクエストは、GitHub リポジトリでのみ利用できます。

### 前提条件 {#prerequisites}

- [GitHub インテグレーション][4]が設定され、Dockerfile を含むリポジトリに Datadog GitHub App がインストールされています。GitHub App には、以下のリポジトリ権限が必要です。
  - **[Contents]**: 読み取りと書き込み
  - **[Pull requests]**: 読み取りと書き込み
- GitHub ユーザーアカウントが Datadog に接続されており、リポジトリへの書き込み権限があります。Datadog はユーザーに代わってプルリクエストを作成します。

### Datadog プルリクエストの作成 {#create-datadog-pull-requests}

1. [Cloud Security Setup page][5]で GitHub アカウントを探し、{{< ui >}}Dockerfile scanning{{< /ui >}} をオンにします。
1. {{< ui >}}Select Dockerfiles{{< /ui >}} をクリックします。サイドパネルには、リポジトリごとにグループ化された Dockerfile が、以下のいずれかのステータスで表示されます。
   - {{< ui >}}Need label{{< /ui >}}: Dockerfile に 1 つまたは両方のイメージソースラベルがないか、ラベルの値が正しくありません。
   - {{< ui >}}In progress{{< /ui >}}: その Dockerfile に対する Datadog プルリクエストが開かれています。
   - {{< ui >}}Labeled{{< /ui >}}: 最終ビルドステージに両方のイメージソースラベルが含まれています。

   特定の Dockerfile を見つけるには、検索するか、リポジトリまたはステータスで絞り込みます。
1. ラベルを付ける Dockerfile を選択し、プルリクエストを作成するボタン(例: {{< ui >}}Create 1 PR{{< /ui >}})をクリックして確定します。
1. GitHub でプルリクエストを確認し、マージします。Datadog は、マージ後にビルドされたイメージの脆弱性を Dockerfile にリンクします。

<div class="alert alert-info">Datadog は、選択された Dockerfile をリポジトリごとにグループ化し、それぞれ最大 20 個の Dockerfile を含むプルリクエストを作成します。20 個を超える Dockerfile が選択されたリポジトリには、複数のプルリクエストが作成されます。一度に最大 100 個の Dockerfile を選択できます。</div>

## ビルド時のラベル追加 {#add-labels-at-build-time}

任意の Git プロバイダーを使用して、ラベルを自分で設定できます。

### Dockerfile でのラベル設定 {#set-labels-in-the-dockerfile}

最終ビルドステージに `LABEL` 命令を追加します:

```dockerfile
FROM gcr.io/distroless/base-debian12
LABEL org.opencontainers.image.source="https://github.com/org/repo"
LABEL com.datadoghq.image.source_path="docker/api/Dockerfile"
```

### docker build によるラベル設定 {#set-labels-with-docker-build}

`docker build --label` を使用してラベルを渡します:

```bash
docker build \
  --file docker/api/Dockerfile \
  --label org.opencontainers.image.source="https://github.com/org/repo" \
  --label org.opencontainers.image.revision="$(git rev-parse HEAD)" \
  --label com.datadoghq.image.source_path="docker/api/Dockerfile" \
  -t myapp:latest .
```

Datadog Security CLI でも、`--dockerfile` フラグを使用してスキャン時にこのメタデータを追加できます。[脆弱性を Dockerfile に関連付ける][6]を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[3]: https://specs.opencontainers.org/image-spec/annotations/
[4]: /ja/integrations/github/
[5]: https://app.datadoghq.com/security/configuration/csm/setup
[6]: /ja/security/cloud_security_management/setup/ci_cd/#link-dockerfile-to-vulnerabilities