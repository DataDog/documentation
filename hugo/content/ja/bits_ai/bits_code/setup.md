---
aliases:
- /ja/bits_ai/bits_ai_dev_agent/setup/
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/bits-code/
  tag: ブログ
  text: Bits Code を使用して Datadog の検出結果を自動コード修正に変換する
title: Bits Code のセットアップ
---
## 概要 {#overview}

[Bits Code][8] は[ソースコードプロバイダー][11]と統合され、Datadog で検出された問題に基づいてプルリクエストやマージリクエストを開き、更新し、反復処理します。セットアップが完了したら、[Bits Code の使用を開始][7]できます。

## 前提条件 {#prerequisites}

Bits Code をセットアップするには、Datadog ユーザーに以下が必要です。
- [Bits Code Write (`bits_dev_write`) 権限][1]。この権限は、Datadog Standard Role などの管理対象 Datadog ロールに含まれています。
- ([Slack コードチャンネル][13]を有効にする予定がある場合) 以下の権限のうち少なくとも 1 つ:
  - Integrations Manage (`manage_integrations`)
  - User Access Manage (`user_access_manage`)
  - Org Management (`org_management`)

組織がカスタムロールを使用している場合は、管理者がこれらの権限を手動で追加する必要があります。詳細については、[Access Control][1] を参照してください。

## セットアップ {#setup}

1. [サポートされているソースコードプロバイダー][11]のいずれかをインストールし、必要な権限を付与します。

   {{< tabs >}}

{{% tab "GitHub" %}}
1. [GitHub インテグレーション][1]をインストールします。インストールと構成の詳細な手順については、[GitHub インテグレーションガイド][2]を参照してください。
1. GitHub アカウントで {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Apps{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}} に移動し、GitHub の権限を構成します。
   1. Bits Code の基本機能を有効にするには、以下の権限を設定します。
      - {{< ui >}}Repository permissions{{< /ui >}}
        - リポジトリのコンテンツ: 読み取りと書き込み
        - プルリクエスト: 読み取りと書き込み
      - {{< ui >}}Subscribe to events{{< /ui >}}
        - プッシュ
   1. (オプション) プルリクエストの反復時に Bits Code が CI ログを使用できるようにするには、CI ログを Datadog に送信し、[自動プッシュ](#enable-auto-push)機能を有効にする必要があります。このためには追加の権限が必要です。 
       - {{< ui >}}Repository permissions{{< /ui >}}
         - チェック: 読み取り  
         - コミットステータス: 読み取り専用 
       - {{< ui >}}Subscribe to events{{< /ui >}}
         - 実行のチェック
         - スイートのチェック  
         - 問題のコメント  
         - ステータス

[1]: https://app.datadoghq.com/integrations/github
[2]: /ja/integrations/github/
{{% /tab %}}

{{% tab "GitLab" %}}
1. [GitLab ソースコードインテグレーション][1]をインストールします。インストールと構成の詳細な手順については、[GitLab ソースコードインテグレーションガイド][2]を参照してください。
1. GitLab の[サービスアカウント][3]が以下の要件を満たしていることを確認します。
   - サービスアカウントにはプロジェクトに対する [Developer ロール][4]が付与されている必要があります。このロールは[グループ][5]から継承できます。
   - サービスアカウントの[パーソナルアクセストークン][7]には、次の[スコープ][6]が必要です。`api`、`write_repository`、および `read_user`。

   <div class="alert alert-warning">既存の GitLab パーソナルアクセストークンのスコープは変更できません。上記のスコープを含むトークンを作成する必要がある場合には、GitLab ソースコードインテグレーションを使用するほかの Datadog 製品で<a href="/integrations/gitlab-source-code/#required-gitlab-scopes">必要なすべてのスコープ</a>を追加します。</div>

[1]: https://app.datadoghq.com/integrations/gitlab-source-code
[2]: /ja/integrations/gitlab-source-code/
[3]: https://docs.gitlab.com/user/profile/service_accounts/
[4]: https://docs.gitlab.com/user/permissions/#default-roles
[5]: https://docs.gitlab.com/user/permissions/#groups
[6]: https://docs.gitlab.com/user/profile/personal_access_tokens/#personal-access-token-scopes
[7]: https://docs.gitlab.com/user/profile/personal_access_tokens/
{{% /tab %}}

{{% tab "Azure DevOps" %}}
1. [Azure DevOps ソースコードインテグレーション][101]をインストールします。インストールと構成の詳細な手順については、[Azure DevOps ソースコードインテグレーションガイド][102]を参照してください。
2. Microsoft Entra アプリのサービスプリンシパルが各プロジェクトの Project Contributor であるか、以下の[リポジトリ権限][103]を持つカスタムグループに属していることを確認します。
   - コントリビュート
   - プルリクエストへのコントリビュート
   - ブランチの作成
   - 読み取り
3. プルリクエストのステータスコメントで CI Auto-fix を利用できるようにするには、サービスプリンシパルが各プロジェクトで[ビルドを表示][105]できることを確認します。この権限がない場合、ステータスコメントは失敗した CI チェックの修正を提案する代わりに、権限の付与を求めるようになります。

[コミット作成者のメール検証][104]が有効になっている場合は、許可されたメールアドレスに `no-reply@dtdg.co` を追加してください。Bits Code は作成するコミットにこのアドレスを使用します。

[101]: https://app.datadoghq.com/integrations/azure-devops-source-code
[102]: /ja/integrations/azure-devops-source-code/
[103]: https://learn.microsoft.com/en-us/azure/devops/repos/git/set-git-repository-permissions
[104]: https://learn.microsoft.com/en-us/azure/devops/repos/git/repository-settings#commit-author-email-validation-policy
[105]: https://learn.microsoft.com/en-us/azure/devops/pipelines/policies/permissions
{{% /tab %}}

{{% tab "Bitbucket" %}}
1. [Bitbucket Cloud ソースコードインテグレーション][101]をインストールします。インストールと構成の詳細な手順については、[Bitbucket Cloud ソースコードインテグレーションガイド][102]を参照してください。

[101]: https://app.datadoghq.com/integrations/bitbucket-source-code/
[102]: /ja/integrations/bitbucket-source-code/
{{% /tab %}}

{{< /tabs >}}

2. (オプション) [Slack コードチャンネル][13]を使用する予定がある場合:
      - [Bits Chat Slack インテグレーション][14]をセットアップし、コードチャンネルに必要な [Slack スコープ][15]を付与します。
         - `channels:history`
         - `groups:history`
         - `chat:write`
         - `channels:manage`
         - `app_mentions:read`
         - (オプション) `chat:write.customize`
      - [{{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Slack{{< /ui >}}][16] で、{{< ui >}}Enable Slack Code Channels{{< /ui >}} トグルをオンに設定します。{{< ui >}}Repositories{{< /ui >}} では、特定のリポジトリで Slack コードチャンネルの作成を無効にできます。

3. (オプション) 以下の追加の構成オプションを参照します。

## 追加の構成 {#additional-configuration}

これらのオプションの構成は、Bits Code を最大限に活用する上で役立ちます。

### テレメトリタグ付けの構成 {#configure-telemetry-tagging}

Bits Code は `service` および`version` テレメトリタグを使用して、検出された問題 (エラーや脆弱性など) を、その時点で実行されていたコードのバージョンと照合します。 

テレメトリタグ付けを構成するには、[Git 情報を使用した APM テレメトリのタグ付け][4]を参照してください。

また、Bits Code 設定の [{{< ui >}}Repositories{{< /ui >}}][5] > {{< ui >}}Service Repository Mapping{{< /ui >}} で、サービスとリポジトリのマッピングを手動で構成することもできます。

### 自動プッシュの有効化 {#enable-auto-push}

自動プッシュにより、Bits Code は支援できる問題を検出した際に、ブランチの作成、コードのプッシュ、PR または MR のオープンを行うことができます。自動プッシュは PR または MR を開いて変更をプッシュするだけのものであり、コードをマージすることはありません。自動プッシュが無効になっている場合、コードがプッシュされる前に Datadog (または [Slack コードチャンネル][13]) でコードをレビューする必要があります。

自動プッシュを有効にするには、{{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}General{{< /ui >}}][6] に移動します。


#### セキュリティ上の考慮事項 {#security-considerations}

AI ベースのツールに信頼できないデータの読み取りを許可すると、攻撃者がその出力に影響を与えることができるようになります。自動プッシュの動作は、Bits Code が扱うデータの種類によって異なります。コードのみのワークフローは、Agent が直接検査できるソースコードに対して動作しますが、テレメトリベースのワークフロー (エラーやトレースなど) には、信頼できないランタイム入力が含まれる場合があります。

安全性と自動化のバランスをとるために、[Datadog][6] で自動プッシュの動作を構成できます (例: 自動プッシュをコードのみのワークフローに制限する、またはテレメトリが関与する場合はレビューを必須にするなど)。Datadog は変更をプッシュする前に、Agent が生成したすべてのコードをスキャンしますが、これらのセーフガードはフールプルーフではありません。

### カスタム指示の構成 {#configure-custom-instructions}

Bits Code は、以下を含むリポジトリからカスタム指示ファイルを読み込みます。

- `AGENTS.md`
- `CLAUDE.md`
- `agent.md`
- `.cursorrules`
- `.windsurfrules`
- `copilot-instructions.md`

また、{{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}General{{< /ui >}}][6] の {{< ui >}}Global Agent Instructions{{< /ui >}} セクションで、すべての Bits Code セッションに適用されるグローバルなカスタム指示を定義することもできます。

カスタム指示ファイルは、Bits Code に使用させたい[カスタムスキル][12]をメンションする上で適しています。

## 環境のセットアップ {#environment-setup}

ネットワークアクセスポリシーやリポジトリ固有のツールなど、Bits Code の実行環境を構成します。

### インターネットアクセスの構成 {#configure-internet-access}

デフォルトでは、Bits Code はエージェントの実行中に**インターネットにアクセスできません**。エージェントがアクセスできる外部ドメインを構成するには、{{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}General{{< /ui >}}][6] に移動し、{{< ui >}}Internet Access{{< /ui >}} セクションを見つけます。次のアクセスポリシーのいずれかを選択します。{{< ui >}}No Internet Access{{< /ui >}}、{{< ui >}}Default Allowlist{{< /ui >}}、{{< ui >}}Custom + Default Allowlist{{< /ui >}}、{{< ui >}}Custom Allowlist{{< /ui >}}。

デフォルトの許可リストには、以下のドメインが含まれています。このリストは、ユーザーからのフィードバックやエコシステムの変更に基づいて、今後変化していきます。変更を回避するには、カスタム許可リストを構成してください。

| カテゴリ | ドメイン |
|---|---|
| Clojure/JVM | `repo.clojars.org` |
| Datadog ドキュメント | `docs.datadoghq.com` |
| Go | `pkg.go.dev`、`proxy.golang.org`、`sum.golang.org`、`vuln.go.dev` |
| Java/JVM | `repo1.maven.org` |
| JavaScript/TypeScript | `registry.npmjs.org`、`registry.yarnpkg.com`、`repo.yarnpkg.com` |
| .NET/C# | `api.nuget.org` |
| PHP | `packagist.org`、`repo.packagist.org` |
| Python | `files.pythonhosted.org`、`pypi.org`、`pypi.python.org`、`pythonhosted.org` |
| Ruby | `api.rubygems.org`、`index.rubygems.org`、`rubygems.org` |
| Rust | `index.crates.io`、`static.crates.io` |
| Ubuntu | `archive.ubuntu.com`、`ports.ubuntu.com`、`security.ubuntu.com` |

### Docker および Docker Compose の使用 {#use-docker-and-docker-compose}

Bits Code セッションは、Docker および Docker Compose コマンドをサポートしています。リポジトリのセットアップ、テスト、および検証の一環として、イメージのビルドやコンテナの実行ができます。

| ワークフロー | サポートされている機能 |
|---|---|
| イメージのビルド | `docker build` および Compose を使用した標準的な Dockerfile ビルド。|
| コンテナの実行 | `docker exec` を使用した、フォアグラウンドおよびバックグラウンドでの実行、ログの確認、実行中のコンテナ内でのコマンド実行。|
| 依存サービスの開始 | `condition: service_healthy` を使用した Compose ヘルスチェック、`up --wait`、および`depends_on`。|
| サービスの接続 | 共有ブリッジネットワーク、名前付きネットワーク、およびサービス名 DNS。|
| ファイルの共有 | リポジトリファイル用のバインドマウントと、コンテナデータ用の名前付きボリューム。|

Docker デーモンをインストールしたり起動したりする必要はありません。イメージとビルドは、サンドボックスの利用可能なストレージを共有します。

レジストリへのアクセスは、組織の[インターネットアクセス](#configure-internet-access)ポリシーに従います。レジストリおよびイメージレイヤーのダウンロードに使用される追加ホストを許可します。プライベートレジストリには認証も必要です。

#### コンテナポートの公開 {#publish-container-ports}

個別の TCP ポートを公開して、サンドボックス内のほかのプロセスからコンテナサービスにアクセスできるようにします。例として、Compose ファイルのサービスの下にこのマッピングを追加します。

```yaml
ports:
  - "127.0.0.1:18080:8080"
```

コンテナ内の `0.0.0.0:8080` でリッスンするようにアプリケーションを設定します。サンドボックス内のほかのプロセスは、`http://127.0.0.1:18080` でアクセスできます。このマッピングによって、お使いのコンピューターからサービスにアクセスできるようになったり、公開インターネット上のエンドポイントが作成されたりすることはありません。

ホストアドレスを省略するか、`0.0.0.0` を指定すると、公開されたポートもサンドボックスのループバック (`127.0.0.1`) にバインドされます。同じコンテナネットワーク上のサービスは、ポートを公開することなく、サービス名とコンテナポートを使用して通信できます。

#### Docker の制限 {#docker-limitations}

- ポートの公開は IPv4 TCP のみをサポートしています。UDP、IPv6、およびポート範囲はサポートされていません。ホストアドレスを省略するか、`127.0.0.1` または `0.0.0.0` を指定します。ほかのホストアドレスはサポートされていません。
- ポートが公開されているコンテナは、単一のネットワークを使用する必要があります。
- BuildKit 固有の機能および `docker buildx` はサポートされていません。
- コンテナごとの CPU およびメモリ制限はサポートされていません。
- 実行中のコンテナプロセスは、サンドボックスの復元や置換後も存続しません。コンテナまたは Compose のセットアップコマンドを使用してサービスを再起動します。新しいサンドボックスでは、キャッシュされたイメージや保存されたボリュームデータに依存しないようにします。

### リポジトリ環境の構成 {#configure-repository-environment}

Bits Code が依存関係、フォーマッター、リンター、およびコードベースに必要なビルドツールをインストールするためのカスタム環境を構成します。各リポジトリは分離された専用のサンドボックスで実行され、環境はそのサンドボックスの設定を定義します。

リポジトリ環境を構成するには、次のようにします。

1. {{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Repositories{{< /ui >}}][5] に移動し、{{< ui >}}Environments{{< /ui >}} セクションを見つけます。
1. {{< ui >}}Add Environment{{< /ui >}} をクリックしてリポジトリ構成を作成します。
   1. ドロップダウンからリポジトリを選択します。
   1. (オプション) {{< ui >}}Pre-installed Languages{{< /ui >}} で {{< ui >}}Select Versions{{< /ui >}} をクリックし、サンドボックスが使用する言語バージョンを指定します。
   1. (オプション) 環境変数とシークレットを定義します。環境変数は、環境のセットアップ中と Bits Code の実行中の両方で使用できます。シークレットは、環境のセットアップ中にのみ環境変数として使用できます。ここで定義された値は、同じ名前で[組織値](#configure-organization-environment-variables-and-secrets)と置き換えます。
   1. (オプション) 実行するセットアップコマンドを含むシェルスクリプトを追加します (例: `pip install -r requirements.txt`)。
1. セットアップコマンドを実行して、正常に完了することを確認します。選択されたリポジトリへの書き込みアクセス権が必要です。
1. 構成を保存します。

Bits Code は起動時にセットアップコマンドを実行し、環境にインストールされているツールを使用できます。セットアップコマンドは、依存関係をダウンロードするためにネットワークアクセスが有効な状態で実行されます。セットアップ完了後、エージェント実行中のアウトバウンドネットワークアクセスは、[インターネットアクセス](#configure-internet-access)ポリシーによって制御されます。セットアップコマンドはリポジトリ内のコードに対して実行されるため、リポジトリのコードを信頼する場合にのみ有効にしてください。

**注**: 最適な結果を得るには、コードのビルドとテストの方法を記載した[カスタム指示ファイル](#configure-custom-instructions) (例: `claude.md`) をリポジトリに追加してください。

#### 組織の環境変数とシークレットを構成する {#configure-organization-environment-variables-and-secrets}

各リポジトリで繰り返す代わりに、組織の環境変数とシークレットを一度定義します。すべてのリポジトリ環境がそれらを継承します。組織の環境変数は、環境のセットアップ中と Bits Code の実行中の両方で使用できます。組織のシークレットは、環境のセットアップ中にのみ環境変数として使用できます。セットアップコマンドがないリポジトリ環境でも組織の環境変数は継承されますが、組織のシークレットは継承されません。

これらを構成するには、{{< ui >}}Bits Code{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Repositories{{< /ui >}}][5] に移動し、{{< ui >}}Environments{{< /ui >}} セクションを見つけます。名前は有効なシェル環境変数の識別子である必要があります。リポジトリ環境では継承された環境変数やシークレットを無効にすることもでき、その場合、その名前はリポジトリで使用できなくなります。値を再度継承するには、継承の除外設定を解除します。

組織の環境変数とシークレットを管理するには、[`Bits Code Write`][1]、`Integrations Manage`、`User Access Manage`、または `Org Management` のいずれかの権限が必要です。これらの権限は、値を継承するリポジトリへのソースコードアクセスを必要としません。これらの権限を持つユーザーは、組織内のすべてのリポジトリにおいて、環境のセットアップとエージェントの実行に影響を与えることができます。これらの権限は、必要とするユーザーにのみ付与してください。

## トラブルシューティング {#troubleshooting}

### GitHub PR の作成の予期しない失敗 {#creation-of-github-prs-fails-unexpectedly}

場合によっては、特にブランチが多いリポジトリでは、GitHub はセッション用のブランチを作成する際に権限チェックを実行しません。カスタム GitHub アプリを使用している場合は、[GitHub インテグレーション][2]でアプリに `workflows:write` 権限を追加することで、この問題を回避できます。

**注**: この権限により、Bits AI はリポジトリ内にワークフローを作成できるようになりますが、セキュリティ上の影響があります。

[1]: /ja/account_management/rbac/permissions/#bits-ai
[2]: https://app.datadoghq.com/integrations/github
[4]: /ja/integrations/guide/source-code-integration/?tab=go#tag-your-apm-telemetry-with-git-information
[5]: https://app.datadoghq.com/code/settings?tab=repositories
[6]: https://app.datadoghq.com/code/settings
[7]: /ja/bits_ai/bits_code/#start-a-session
[8]: /ja/bits_ai/bits_code/
[11]: /ja/bits_ai/bits_code/#supported-source-code-providers
[12]: /ja/bits_ai/bits_code/#custom-agent-skills-and-instructions
[13]: /ja/bits_ai/bits_code/slack_code_channels/
[14]: /ja/bits_ai/bits_chat/usage/#slack
[15]: https://docs.slack.dev/reference/scopes/
[16]: https://app.datadoghq.com/code/settings/slack

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}