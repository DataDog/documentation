---
description: ソースコード管理 (SCM) プロバイダーのインテグレーションを通じて、Git リポジトリを Datadog に接続します。
further_reading:
- link: /integrations/github/
  tag: ドキュメント
  text: GitHub Integration について学ぶ
- link: /integrations/gitlab-source-code/
  tag: ドキュメント
  text: GitLab Source Code Integration について学ぶ
- link: /integrations/azure-devops-source-code/
  tag: ドキュメント
  text: Azure DevOps Source Code Integration について学ぶ
- link: /integrations/bitbucket-source-code/
  tag: ドキュメント
  text: Bitbucket Source Code Integration について学ぶ
title: ソースコード管理プロバイダー
---
ソースコード関連のほとんどの機能を使用するには、Datadog のファーストパーティのソースコード管理 (SCM) プロバイダーインテグレーションを通じて、Git リポジトリを Datadog に接続する必要があります。リポジトリを接続した後、Datadog はリポジトリへの繰り返しのリクエストを減らし、機能のパフォーマンスを維持するために、リポジトリの内容を最大 7 日間保存する場合があります。

## ソースコード管理プロバイダー {#source-code-management-providers}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">GitLab Source Code integration は、選択したサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).GovCloud では、ソースコード接続に <a href="/integrations/github/">GitHub integration</a> を使用します。</div>
{{< /site-region >}}

Datadog は、以下に記載されている SCM プロバイダーに対して、以下の機能をサポートしています。詳細については、[コードスニペットとコンテキストリンク][1]および[PR コメント][2]を参照します: 

| 機能 | GitHub | GitLab | Azure DevOps | Bitbucket |
|---|---|---|---|---|
| **SaaS インスタンスの接続** | はい <br />(GitHub.com および GitHub Enterprise Cloud) | はい <br />(GitLab.com) | はい <br />(Azure DevOps Services) | はい <br />(Bitbucket Cloud Premium) |
| **オンプレミスインスタンスの接続** | はい <br />(GitHub Enterprise Server) | はい <br />(GitLab Self-Managed または GitLab Dedicated) | いいえ <br />(Azure DevOps Server) | いいえ <br />(Bitbucket Data Center または Bitbucket Server)|
| **コンテキストリンク** | はい | はい | はい | はい |
| **コードスニペット** | はい | はい | はい | はい |
| **PR コメント** | はい | はい | はい | はい |

{{< tabs >}}
{{% tab "GitHub (SaaS およびオンプレミス)" %}}

<div class="alert alert-info">
GitHub インスタンスのリポジトリは、GitHub.com、GitHub Enterprise Cloud (SaaS)、および GitHub Enterprise Server (オンプレミス) でサポートされています。GitHub Enterprise Server の場合、インスタンスにインターネットからアクセスできる必要があります。必要に応じて、<a href="https://docs.datadoghq.com/api/latest/ip-ranges/">Datadog の <code>webhooks</code> IP アドレス</a>を許可リストに追加して、Datadog がインスタンスに接続できるようにします。</br>インスタンスが内部/プライベートネットワークでホストされ、パブリック DNS エイリアスを通じて公開されている場合 (推奨)、パブリックホスト名を使用してインテグレーションを構成します。その後、ホスト名のエイリアスを有効にするため、パブリックホスト名と内部ホスト名の両方を伝えて <a href="/help">Datadog Support に連絡してください</a>。
</div>

Datadog の[GitHub integration][101]を[インテグレーションタイル][102]から、または他の Datadog 製品のオンボーディング中にインストールして、GitHub リポジトリに接続します。

[101]: https://docs.datadoghq.com/ja/integrations/github/
[102]: https://app.datadoghq.com/integrations/github/

{{% /tab %}}
{{% tab "GitLab (SaaS およびオンプレミス)" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">GitLab Source Code integration は、選択したサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).GovCloud では、ソースコード接続に <a href="/integrations/github/">GitHub integration</a> を使用します。</div>
{{< /site-region >}}

<div class="alert alert-info">
GitLab インスタンスのリポジトリは、GitLab.com (SaaS) と GitLab Self-Managed/Dedicated (オンプレミス) の両方でサポートされています。GitLab Self-Managed の場合、インスタンスにインターネットからアクセスできる必要があります。必要に応じて、<a href="https://docs.datadoghq.com/api/latest/ip-ranges/">Datadog の <code>webhooks</code> IP アドレス</a>を許可リストに追加して、Datadog がインスタンスに接続できるようにします。</br>インスタンスが内部/プライベートネットワークでホストされ、パブリック DNS エイリアスを通じて公開されている場合 (推奨)、パブリックホスト名を使用してインテグレーションを構成します。その後、ホスト名のエイリアスを有効にするため、パブリックホスト名と内部ホスト名の両方を伝えて <a href="/help">Datadog Support に連絡してください</a>。
</div>

Datadog の[GitLab Source Code integration][101]を[インテグレーションタイル][102]から、または他の Datadog 製品のオンボーディング中にインストールして、GitLab リポジトリに接続します。

[101]: https://docs.datadoghq.com/ja/integrations/gitlab-source-code/
[102]: https://app.datadoghq.com/integrations/gitlab-source-code/

{{% /tab %}}
{{% tab "Azure DevOps (SaaS のみ)" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Azure DevOps Source Code integration は、選択したサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).GovCloud では、ソースコード接続に <a href="/integrations/github/">GitHub integration</a> を使用します。</div>
{{< /site-region >}}

<div class="alert alert-warning">
Azure DevOps 組織のリポジトリは、Azure DevOps Services (SaaS) でサポートされています。Azure DevOps Server (オンプレミス) は<strong>非対応</strong>です。
</div>

Datadog の Azure DevOps Source Code integration を[インテグレーションタイル][101]から、または他の Datadog 製品のオンボーディング中にインストールして、Azure DevOps リポジトリに接続します。

[101]: https://app.datadoghq.com/integrations/azure-devops-source-code/

{{% /tab %}}
{{% tab "Bitbucket (SaaS のみ)" %}}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Bitbucket Cloud Source Code integration は、選択したサイトではサポートされていません ({{< region-param key="dd_site_name" >}}).GovCloud では、ソースコード接続に <a href="/integrations/github/">GitHub integration</a> を使用します。</div>
{{< /site-region >}}

<div class="alert alert-warning">
Bitbucket ワークスペースのリポジトリは、Bitbucket Cloud (SaaS) でサポートされています。Bitbucket Server および Bitbucket Data Center (オンプレミス) は <strong>非対応</strong>です。
</div>

[Bitbucket integration][103]は、リポジトリイベントを収集します。

Datadog の[Bitbucket Cloud Source Code integration][102]を[インテグレーションタイル][101]から、または他の Datadog 製品のオンボーディング中にインストールして、Bitbucket Cloud リポジトリに接続します。

[101]: https://app.datadoghq.com/integrations/bitbucket-source-code/
[102]: /ja/integrations/bitbucket-source-code/
[103]: /ja/integrations/bitbucket/

{{% /tab %}}
{{% tab "その他の SCM プロバイダー" %}}

<div class="alert alert-danger">
セルフホストインスタンスやプライベート URL 上のリポジトリは、そのままではサポートされていません。この機能を有効にするには、<a href="/help">サポートにお問い合わせください</a>。
</div>

他の SCM プロバイダーを使用している場合でも、手動でテレメトリをソースコードにリンクできます。そのためには、[`datadog-ci git-metadata upload`][1]コマンドを使用してリポジトリメタデータをアップロードします。`datadog-ci v2.10.0`以降が必要です。

Git リポジトリ内で `datadog-ci git-metadata upload` を実行すると、Datadog はリポジトリ URL、現在のブランチのコミット SHA、および追跡対象のファイルパスのリストを受信します。

Datadog と同期する必要があるすべてのコミットに対して、このコマンドを実行します。

### 検証 {#validation}

データが収集されていることを確認するため、CI パイプラインで `datadog-ci git-metadata upload` を実行します。

次のような出力が表示されます。

```
Reporting commit 007f7f466e035b052415134600ea899693e7bb34 from repository git@my-git-server.com:my-org/my-repository.git.
180 tracked file paths will be reported.
Successfully uploaded tracked files in 1.358 seconds.
Syncing GitDB...
Successfully synced git DB in 3.579 seconds.
✅ Uploaded in 5.207 seconds.
```

[1]: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/git-metadata
{{% /tab %}}
{{< /tabs >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/source_code/snippets-and-links/
[2]: /ja/source_code/pr-comments/