---
disable_toc: false
further_reading:
- link: /security/cloud_security_management/vulnerabilities
  tag: ドキュメント
  text: Cloud Security Vulnerabilities
- link: /containers/monitoring/container_images
  tag: ドキュメント
  text: コンテナイメージの表示
- link: /security/cloud_security_management/setup/agent
  tag: ドキュメント
  text: Cloud Security 向け Datadog Agent のセットアップ
title: CI/CD におけるコンテナイメージスキャン
---
## 概要 {#overview}

Cloud Security を使用すると、コンテナイメージを本番環境にデプロイする前に、CI/CD 中に脆弱性をスキャンできます。脆弱性スキャンをパイプラインに直接統合することで、開発ライフサイクルの早い段階でセキュリティ問題を検出し、修正できます。

CI/CD ベースのコンテナイメージスキャンに対応するため、Datadog は **Datadog Security CLI** を提供しています。CLI (コマンドラインインターフェイス) は CI ジョブ内で直接実行できるように設計されており、パイプラインの一部としてスキャンを実行するタイミングと方法を完全に制御できます。

**注**: 本番環境での脆弱性管理については、[Cloud Security Vulnerabilities][1] を参照してください。

## はじめに {#get-started}

CI/CD でのコンテナイメージスキャンを開始するには、以下を行います。

1. [Datadog の認証情報を設定する](#configure-datadog-credentials)
2. [Datadog Security CLI をインストールする](#install-the-datadog-security-cli) (CI/CD パイプライン内)
3. [スキャン結果を表示する](#view-scan-results) ([Cloud Security Vulnerabilities][3] ページ)
4. オプションとして、[開発中にローカルスキャンを実行する](#run-local-scans-during-development)ことで、反復を高速化できます

### Datadog の認証情報の設定 {#configure-datadog-credentials}

スキャン結果を Datadog にアップロードするには、CI パイプラインで以下の環境変数を設定します。

| 名前         | 説明                                                                                                                | 必須 | デフォルト         |
|--------------|----------------------------------------------------------------------------------------------------------------------------|----------|-----------------|
| `DD_API_KEY` | Datadog API キー。このキーは [Datadog organization][4] で作成されるため、シークレットとして保存する必要があります。           | はい      |                 |
| `DD_APP_KEY` | Datadog アプリケーションキー。[Datadog organization][5] で作成されるこのキーには `appsec_vm_read` スコープを含め、シークレットとして保存する必要があります。   | はい      |                 |
| `DD_SITE`    | 情報の送信先となる [Datadog site][6]。お使いの Datadog サイトは {{< region-param key="dd_site" code="true" >}}.       | いいえ       | `datadoghq.com` |

<div class="alert alert-info">
機密性の高い認証情報を保護するため、API キーとアプリケーションキーは CI/CD プラットフォームのシークレットとして保存してください。
</div>


### Datadog Security CLI のインストール {#install-the-datadog-security-cli}

Datadog Security CLI は Datadog のパッケージリポジトリからインストールできます。Datadog Security CLI は Debian/Ubuntu、Red Hat/CentOS、macOS システムにインストールできます。コンテナイメージスキャンは、以下を含むすべての主要な CI/CD プラットフォームで動作します。
- GitHub Actions
- GitLab CI/CD
- Azure DevOps
- シェルスクリプトを実行できるその他の CI プロバイダー

カスタマイズ可能なスクリプトアプローチにより、パイプラインでいつ、どのようにスキャンを実行するかを完全に制御できます。以下からインストール方法を選択します。


{{< tabs >}}
{{% tab "Debian/Ubuntu" %}}

#### パッケージリポジトリからインストール {#install-from-package-repository}

```bash
# Import Datadog APT signing key
DD_APT_KEY_URL="https://keys.datadoghq.com/DATADOG_APT_KEY_CURRENT.public"
curl -fsSL "$DD_APT_KEY_URL" | sudo gpg --dearmor -o /usr/share/keyrings/datadog-archive-keyring.gpg

# Add Datadog repository
echo "deb [signed-by=/usr/share/keyrings/datadog-archive-keyring.gpg] https://apt.datadoghq.com/ stable datadog-security-cli" \
| sudo tee /etc/apt/sources.list.d/datadog-security-cli.list

# Update package list and install
sudo apt update
sudo apt install datadog-security-cli
```

{{% /tab %}}
{{% tab "Red Hat/CentOS" %}}

#### パッケージリポジトリからインストール {#install-from-package-repository-1}

```bash
# Import Datadog RPM signing key
sudo rpm --import https://keys.datadoghq.com/DATADOG_RPM_KEY_CURRENT.public

# Add Datadog repository
sudo tee /etc/yum.repos.d/datadog-security-cli.repo > /dev/null <<'EOF'
[datadog-security-cli]
name=Datadog Security CLI
baseurl=https://yum.datadoghq.com/stable/datadog-security-cli/$basearch/
enabled=1
gpgcheck=1
gpgkey=https://keys.datadoghq.com/DATADOG_RPM_KEY_CURRENT.public
repo_gpgcheck=1
EOF

# Install the CLI
sudo yum install datadog-security-cli
```

{{% /tab %}}
{{% tab "macOS" %}}

#### Homebrewでインストール {#install-with-homebrew}

```bash
# Install via Homebrew
brew install --cask datadog-security-cli
```

{{% /tab %}}
{{< /tabs >}}

#### 最初のスキャンの実行 {#run-your-first-scan}

Datadog Security CLI をインストールした後、Datadog の認証情報を設定し、コンテナイメージをスキャンします:

```bash
# Configure Datadog credentials
export DD_API_KEY=<your_api_key>
export DD_APP_KEY=<your_app_key>
export DD_SITE={{< region-param key="dd_site" >}}

# Scan your container image
datadog-security-cli image myimage:tag
```

CLI はスキャン結果をターミナルに直接出力し、以下を表示します:
- イメージ情報 (名前、ダイジェスト、オペレーティングシステム)
- 検出された脆弱性の総数
- 深刻度別の内訳 (Critical、High、Medium、Low)
- CVE ID、影響を受けるパッケージ、利用可能な修正方法を含む脆弱性の詳細テーブル

{{< img src="security/vulnerabilities/csm-vm-cli-output.png" alt="コンテナイメージの脆弱性スキャン結果を示す Datadog Security CLI の出力" style="width:100%;" >}}

### スキャン結果の表示 {#view-scan-results}

最初のスキャンを実行すると、数分以内に [Cloud Security Vulnerabilities][3] ページに結果が表示されます。以下の操作が可能です:

- **リソースタイプでフィルタリング**: CI/CD でスキャンされたコンテナイメージに固有の脆弱性を表示します
- **深刻度で優先順位付け**: 緊急および高の脆弱性を優先して対処します
- **修正状況を追跡**: 脆弱性をチームメンバーに割り当て、解決状況を追跡します
- **通知を設定**: 新たな緊急の脆弱性が検出されたときにアラートを受け取ります

{{< img src="security/vulnerabilities/csm-vm-explorer-actionability-2.png" alt="Cloud Security Vulnerabilities Findings ページ" width="100%">}}

### 開発中のローカルスキャン {#run-local-scans-during-development}

変更をコミットして CI で実行する前にすばやく試すには、上記の [インストール方法](#install-the-datadog-security-cli) と同じ方法で Datadog Security CLI をローカルにインストールします。

#### 結果を保存しないローカルスキャン {#scan-locally-without-persisting-results}

ローカルでテストする場合は、`--no-persist` フラグを使用して、結果を Datadog にアップロードせずにイメージをスキャンします:

```bash
# Scan locally without sending results to Datadog
datadog-security-cli image myapp:latest --no-persist
```

これは以下の場合に役立ちます:
- Datadog のデータに影響を与えずに CLI の機能をテストする
- ローカル開発中にコンテナイメージを検証する
- CI に変更をコミットする前に、イメージのビルドをすばやく繰り返す

## スキャンオプション{#scan-options}

Datadog Security CLI は、コンテナイメージのスキャンをカスタマイズするためのさまざまなオプションをサポートしています:

### 深刻度のしきい値の設定 {#configure-severity-thresholds}

```bash
# Fail the build if critical vulnerabilities are found
datadog-security-cli image myapp:latest --fail-on critical

# Fail on high or critical vulnerabilities
datadog-security-cli image myapp:latest --fail-on high
```

### 出力形式{#output-formats}

```bash
# Output results in JSON format
datadog-security-cli image myapp:latest --output json
```

## Dockerfile と脆弱性のリンク {#link-dockerfile-to-vulnerabilities}

Datadog が検出した脆弱性をソースコード (Dockerfile) にリンクできるようにするには、コンテナイメージのビルド時に特定の **OCI イメージアノテーション** を追加する必要があります。

これにより、Datadog は以下を実行できます:
- Container Image Vulnerabilities パネルに **Dockerfile のプレビュー** を直接表示する
- **ソースコードに基づく修復** を有効にし、状況に応じた問題の特定と修正に役立てる

これらのアノテーションは、スキャンされたイメージを対応するリポジトリ、コミット、Dockerfile のパスに関連付けるために必要なメタデータを提供します。

### 必要なアノテーション{#required-annotations}

ビルド時に、以下のアノテーションをイメージに追加します:

- `org.opencontainers.image.source`
  リポジトリの URL (例: `https://github.com/org/repo`)

- `org.opencontainers.image.revision`
  イメージのビルドに使用されたコミット SHA

- `com.datadoghq.image.source_path`
  リポジトリ内の Dockerfile のパス (例: `Dockerfile` または `docker/Dockerfile`)

### オプションのアノテーション{#optional-annotations}

これらのアノテーションは、Datadog によるベースイメージの修復案の改善に役立ちます:

- `org.opencontainers.image.base.name`
  ベースイメージ名 (例: `ubuntu:22.04`)

- `org.opencontainers.image.base.digest`
  ベースイメージのダイジェスト

詳細については、[OCI Image Spec のアノテーションに関するドキュメント][14] を参照してください。

### 例{#example}

#### docker build の使用 {#using-docker-build}

アノテーションの使用が推奨されます。フォールバックとしてラベルもサポートされています。

```bash
docker build \
  --annotation org.opencontainers.image.source="https://github.com/org/repo" \
  --annotation org.opencontainers.image.revision="$(git rev-parse HEAD)" \
  --annotation com.datadoghq.image.source_path="Dockerfile" \
  -t myapp:latest .
```

#### Datadog Security CLI の使用 {#using-the-datadog-security-cli}

アノテーションを手動で追加する代わりに、Datadog Security CLI では `--dockerfile` フラグを使用して、スキャン時に必要なメタデータを直接挿入できます:

```bash
datadog-security-cli image myapp:latest --dockerfile ./Dockerfile
```

## トラブルシューティング{#troubleshooting}

### 認証エラー{#authentication-errors}

認証エラーが発生した場合は、以下を確認します:
1. `DD_API_KEY` と `DD_APP_KEY` が正しく設定されていることを確認します。
2. アプリケーションキーに `appsec_vm_read` スコープがあることを確認します。
3. `DD_SITE` が Datadog 組織のサイトと一致することを確認します。

### イメージが見つからないエラー{#image-not-found-errors}

CLI(コマンドラインインターフェース) がイメージを見つけられない場合: 
1. イメージがローカルに存在するか確認します: `docker images`。
2. 該当する場合はレジストリを含む完全なイメージ名を使用します。
3. スキャン前にイメージがビルドされていることを確認します。

### ネットワーク接続の問題{#network-connectivity-issues}

ネットワークの問題でスキャンが失敗する場合: 
1. CI(継続的インテグレーション) 環境から Datadog サイトにアクセスできることを確認します。
2. プロキシまたはファイアウォールの制限を確認します。
3. アウトバウンドの HTTPS(Hypertext Transfer Protocol Secure) 接続が許可されていることを確認します。

さらにサポートが必要な場合は、[Cloud Security トラブルシューティングガイド][12]を参照するか、[Datadog サポート][13]にお問い合わせください。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_security_management/vulnerabilities
[3]: https://app.datadoghq.com/security/csm/vm
[4]: /ja/account_management/api-app-keys/#api-keys
[5]: /ja/account_management/api-app-keys/#application-keys
[6]: /ja/getting_started/site/
[12]: /ja/security/cloud_security_management/troubleshooting/vulnerabilities/
[13]: /ja/help/
[14]: https://specs.opencontainers.org/image-spec/annotations/