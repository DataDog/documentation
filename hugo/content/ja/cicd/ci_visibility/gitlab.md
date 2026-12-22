---
aliases:
- /ja/continuous_integration/setup_pipelines/gitlab
- /ja/continuous_integration/pipelines/gitlab/
further_reading:
- link: /continuous_integration/pipelines
  tag: ドキュメント
  text: パイプラインの実行結果とパフォーマンスを調査する
- link: /continuous_integration/troubleshooting/
  tag: ドキュメント
  text: CI可視性のトラブルシューティング
- link: /continuous_integration/pipelines/custom_tags_and_measures/
  tag: ドキュメント
  text: カスタムタグとメジャーを追加してパイプラインの可視性を拡張する
title: CI Visibility 向けの GitLab セットアップ
---
## 概要 {#overview}

[GitLab][18] は、統合された CI/CD 機能でソフトウェア開発ライフサイクルを自動化する DevOps プラットフォームです。組み込みのセキュリティ制御を備え、アプリケーションの自動的かつ継続的なデプロイを可能にします。

GitLab 向けに CI Visibility を設定し、パイプラインの実行データを収集し、パフォーマンスのボトルネックを分析し、運用上の問題を調査して、デプロイワークフローを最適化します。

### 互換性 {#compatibility}

| パイプラインの可視性 | プラットフォーム | 定義 |
|---|---|---|
| [実行中のパイプライン][24] | 実行中のパイプライン | 実行中のパイプラインの実行状況を表示します。キューに入っているパイプラインや待機中のパイプラインは、Datadog ではステータスが [Running](実行中) と表示されます。|
| [実行中のジョブ][32] | 実行中のジョブ | 現在実行中のジョブの実行状況を表示します。|
| [ログ分析][28] | ログ分析 | 関連するログに LLM(大規模言語モデル)を使用し、失敗した CI ジョブの根本原因を分析します。|
| ログの相関関係 | ログの相関関係 | パイプラインスパンとログを関連付けます。[Logs Storage][12] が必要です。|
| [クリティカルパス上のCIジョブをフィルタリング][29] | クリティカルパス上のCIジョブをフィルタリング | クリティカルパス上のジョブでフィルタリングします。|
| [部分的な再試行][19] | 部分的なパイプライン | 一部が再試行されたパイプラインの実行状況を表示します。|
| [自動ジョブ再試行][31] | 自動ジョブ再試行 | Datadog は、AI エラーモデルによって一時的な障害と分類された失敗ジョブを再試行します。|
| [手動ステップ][20] | 手動ステップ | 手動でトリガーされたパイプラインを表示します。|
| [キュー時間][21] | キュー時間 | パイプラインジョブが処理される前にキューで待機する時間を確認します。|
| インフラストラクチャメトリクスの相関 | インフラストラクチャメトリクスの相関 | セルフホスト型 GitLab ランナーのジョブを[インフラストラクチャホストメトリクス][14]と関連付けます。|
| 事前定義されたカスタムタグ | 事前定義されたカスタムタグ | 生成されたすべてのパイプライン、ステージ、ジョブのスパンに[カスタムタグ][10]を設定します。|
| [カスタムタグ][15] [と実行時のメジャー][16] | 実行時のカスタムタグとメジャー | 実行時に[カスタムタグとメジャー][13]を設定します。|
| パラメータ | パラメータ | パイプラインがトリガーされたときに、カスタム `env` または `service` パラメータを設定します。|
| [パイプラインの失敗理由][11] | パイプラインの失敗理由 | [エラーメッセージ][15]からパイプラインの失敗理由を特定します。|
| [承認待ち時間][22] | 承認待ち時間  | ジョブとパイプラインが手動承認を待機する時間を確認します。|
| [実行時間][23] | 実行時間  | パイプラインがジョブを実行している時間を確認します。GitLab はこのメトリクスを `duration` と呼びます。GitLab の [Duration](所要時間)と実行時間は、異なる値を示す場合があります。GitLab は、特定の種類の障害(ランナーシステムの障害など)が原因で失敗したジョブを考慮しません。|
| [カスタムスパン][25] | カスタムスパン | パイプラインのカスタムスパンを設定します。|

以下の GitLab バージョンがサポートされています: 

- GitLab.com (SaaS)
- GitLab >= 14.1 (セルフホスト)
- GitLab >= 13.7.0 (セルフホスト)で `datadog_ci_integration` 機能フラグが有効になっている場合

### 用語 {#terminology}

この表は、Datadog CI Visibility と GitLab の概念の対応関係を示しています: 

| Datadog                    | GitLab   |
|----------------------------|----------|
| パイプライン                   | パイプライン |
| ステージ                      | ステージ    |
| Job                        | Job      |
| _Datadog では利用できません_ | スクリプト   |

## Datadog 統合の設定 {#configure-the-datadog-integration}

{{< tabs >}}
{{% tab "GitLab.com" %}}

計測する各[プロジェクト][101]または[グループ][102]で、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}} に移動し、統合を設定します。


統合の構成項目を入力します: 

{{< ui >}}Active{{< /ui >}}
: 統合を有効にします。

{{< ui >}}Datadog site{{< /ui >}}
: データの送信先となる[Datadog サイト][103]を指定します。<br/>
**デフォルト**: `datadoghq.com`<br/>
**選択したサイト**: {{< region-param key="dd_site" code="true" >}}<br/>

{{< ui >}}API URL{{< /ui >}} (任意)
: データの直接送信に使用する API URL を上書きできます。高度な用途でのみ使用します。<br/>
**デフォルト**: (空、上書きなし)

{{< ui >}}API key{{< /ui >}}
: データ送信時に使用する[Datadog API キー][104]を指定します。

{{< ui >}}Enable CI Visibility{{< /ui >}}
: パイプラインのトレーシング、クリティカルパスの計算、パフォーマンス監視など、CI Visibility 機能の有効化を制御します。これらの機能を有効にするには、このボックスがチェックされていることを確認してください。

{{< ui >}}Service{{< /ui >}}(任意)
: 統合によって生成される各スパンに付加するサービス名を指定します。GitLab インスタンスを区別するために使用します。<br/>
**デフォルト**: `gitlab-ci`

{{< ui >}}Env{{< /ui >}} (任意)
: 統合によって生成される各スパンに付加する環境(`env` タグ)を指定します。GitLab インスタンスのグループ(ステージング環境や本番環境など)を区別するために使用します。<br/>
**デフォルト**: `none`

{{< ui >}}Tags{{< /ui >}} (任意)
: 統合によって生成される各スパンにアタッチするカスタムタグを指定します。1 行に 1 つのタグを、`key:value` の形式で指定します。<br/>
**デフォルト**: (空、追加タグなし)<br/>
**注**: GitLab.com および GitLab >= 14.8 のセルフホスト環境でのみ利用できます。

{{< ui >}}Test settings{{< /ui >}} ボタンを使用して統合をテストできます(プロジェクトで統合を設定する場合のみ)。テストが成功したら、{{< ui >}}Save changes{{< /ui >}} をクリックして統合の設定を完了します。ボタンによるテストが失敗した場合は、{{< ui >}}Save changes{{< /ui >}} をクリックし、下の [Recent events](最近のイベント) セクションの履歴で、最初に送信された Webhook が成功しているか確認します。

[101]: https://docs.gitlab.com/ee/user/admin_area/settings/project_integration_management.html#view-projects-that-use-custom-settings
[102]: https://docs.gitlab.com/ee/user/project/integrations/index.html#manage-group-default-settings-for-a-project-integration
[103]: /ja/getting_started/site/
[104]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "GitLab &gt;&equals; 14.1" %}}

計測する各[プロジェクト][101]または[グループ][102]で、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}} に移動し、統合を設定します。{{< ui >}}Admin{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}} に移動して、GitLab [インスタンス][103] レベルで統合を有効にすることもできます。

インテグレーションの設定項目を入力します:

{{< ui >}}Active{{< /ui >}}
: インテグレーションを有効にします。

{{< ui >}}Datadog site{{< /ui >}}
: データを送信する[Datadog サイト][104]を指定します。<br/>
**デフォルト**: `datadoghq.com`<br/>
**選択したサイト**:{{< region-param key="dd_site" code="true" >}}<br/>

{{< ui >}}API URL{{< /ui >}}（任意）
: 高度なシナリオでのみ使用する、データの直接送信に使う API URL を上書きできます。<br/>
**デフォルト**: （空、上書きなし）

{{< ui >}}API key{{< /ui >}}
: データを送信する際に使用する[Datadog API キー][105]を指定します。

{{< ui >}}Enable CI Visibility{{< /ui >}}
: パイプラインのトレーシング、クリティカルパスの計算、パフォーマンス監視など、CI Visibility 機能の有効化を制御します。これらの機能を有効にするには、このボックスがチェックされていることを確認してください。これは GitLab 17.7 以降でのみ表示され、それ以前のバージョンでは必要ありません。

{{< ui >}}Service{{< /ui >}}（任意）
: インテグレーションによって生成される各スパンに付与するサービス名を指定します。GitLab インスタンスを区別するために使用します。<br/>
**デフォルト**: `gitlab-ci`

{{< ui >}}Env{{< /ui >}} （任意）
: インテグレーションによって生成される各スパンに付与する環境 (`env` タグ) を指定します。GitLab インスタンスのグループ (ステージング環境や本番環境など) を区別するために使用します。<br/>
**デフォルト**: `none`

{{< ui >}}Tags{{< /ui >}} （任意）
: インテグレーションによって生成される各スパンに付与するカスタムタグを指定します。`key:value` の形式で、1 行に 1 つのタグを指定します。<br/>
**デフォルト**: (空、追加タグなし)<br/>
**注**: GitLab.com および GitLab 14.8 以降のセルフホスト環境でのみ利用可能です。

{{< ui >}}Test settings{{< /ui >}} ボタンでインテグレーションをテストできます (プロジェクトでインテグレーションを設定する場合のみ利用可能です)。成功したら、{{< ui >}}Save changes{{< /ui >}} をクリックしてインテグレーションの設定を完了します。ボタンによるテストに失敗した場合は、{{< ui >}}Save changes{{< /ui >}} をクリックし、下の [Recent events](最近のイベント) セクションの履歴を見て、最初に送信された Webhook が正常に送信されたことを確認します。

[101]: https://docs.gitlab.com/ee/administration/settings/project_integration_management.html#view-projects-that-use-custom-settings
[102]: https://docs.gitlab.com/ee/user/project/integrations/index.html#manage-group-default-settings-for-a-project-integration
[103]: https://docs.gitlab.com/ee/user/admin_area/settings/project_integration_management.html#manage-instance-level-default-settings-for-a-project-integration
[104]: /ja/getting_started/site/
[105]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "GitLab &lt; 14.1" %}}

`datadog_ci_integration` [機能フラグ][101] を有効にして、インテグレーションを有効にします。

インストールタイプに応じて、GitLab の [Rails Runner][102] を使用する以下のいずれかのコマンドを実行します。

**Omnibus インストール**の場合:

{{< code-block lang="shell" >}}
sudo gitlab-rails runner "Feature.enable(:datadog_ci_integration)"
{{< /code-block >}}

**ソースインストール**の場合:

{{< code-block lang="shell" >}}
sudo -u git -H bundle exec rails runner \
  -e production \
  "Feature.enable(:datadog_ci_integration)"
{{< /code-block >}}

**Kubernetes インストール**の場合:

{{< code-block lang="shell" >}}
kubectl exec -it <task-runner-pod-name> -- \
  /srv/gitlab/bin/rails runner "Feature.enable(:datadog_ci_integration)"
{{< /code-block >}}

次に、計測する各プロジェクトについて、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}} に移動して、[プロジェクト][103] でインテグレーションを設定します。

<div class="alert alert-warning">GitLab の初期バージョンにおける <a href="https://gitlab.com/gitlab-org/gitlab/-/issues/335218">バグ</a>のため、GitLab の UI でオプションが利用可能な場合でも、<strong>GitLab バージョン < 14.1</strong> では <strong>グループまたはインスタンス</strong>レベルで Datadog インテグレーションを有効にできません。</div>


インテグレーションの設定項目を入力します:

{{< ui >}}Active{{< /ui >}}
: インテグレーションを有効にします。

{{< ui >}}Datadog site{{< /ui >}}
: データを送信する [Datadog サイト][104] を指定します。<br/>
**デフォルト**: `datadoghq.com`<br/>
**選択されたサイト**:{{< region-param key="dd_site" code="true" >}}<br/>

{{< ui >}}API URL{{< /ui >}}（任意）
: 高度なシナリオでのみ使用する、データの直接送信に使う API URL を上書きできます。<br/>
**デフォルト**: (空、上書きなし)

{{< ui >}}API key{{< /ui >}}
: データを送信する際に使用する [Datadog API キー][105] を指定します。

{{< ui >}}Service{{< /ui >}}（任意）
: インテグレーションによって生成される各スパンに付与するサービス名を指定します。GitLab インスタンスを区別するために使用します。<br/>
**デフォルト**: `gitlab-ci`

{{< ui >}}Env{{< /ui >}}（任意）
: インテグレーションによって生成される各スパンに付与する環境 (`env` タグ) を指定します。GitLab インスタンスのグループを区別するために使用します (ステージング環境や本番環境など)。<br/>
**デフォルト**: `none`

{{< ui >}}Tags{{< /ui >}}（任意）
: インテグレーションによって生成される各スパンに付与するカスタムタグを指定します。タグを 1 行に 1 つ、`key:value` の形式で指定します。<br/>
**デフォルト**: (空、追加タグなし)<br/>
**注**: GitLab.com および GitLab 14.8 以降のセルフホスト環境でのみ利用可能です。

{{< ui >}}Test settings{{< /ui >}} ボタンでインテグレーションをテストできます (プロジェクトでインテグレーションを設定する場合のみ利用可能です)。成功したら、{{< ui >}}Save changes{{< /ui >}} をクリックしてインテグレーションの設定を完了します。ボタンによるテストに失敗した場合は、{{< ui >}}Save changes{{< /ui >}} をクリックし、下の [Recent events] セクションの履歴を見て、最初に送信された Webhook が正常に送信されたことを確認します。

[101]: https://docs.gitlab.com/ee/administration/feature_flags.html
[102]: https://docs.gitlab.com/ee/administration/operations/rails_console.html#using-the-rails-runner
[103]: https://docs.gitlab.com/ee/user/admin_area/settings/project_integration_management.html#use-custom-settings-for-a-group-or-project-integration
[104]: /ja/getting_started/site/
[105]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}

{{% tab "GitLab &lt; 13.7" %}}

<div class="alert alert-danger">Webhook による直接サポートは現在開発されていません。予期しない問題が発生する可能性があります。Datadog は、代わりに GitLab をアップデートすることを推奨しています。</div>

GitLab の古いバージョンでは、[Webhook][101] を使用してパイプラインデータを Datadog に送信できます。

リポジトリ（または GitLab インスタンスの設定）の {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Webhooks{{< /ui >}} に移動し、新しい Webhook を追加します。

- {{< ui >}}URL{{< /ui >}}:<code>https://webhook-intake.{{< region-param key="dd_site" >}}/api/v2/webhook/?dd-api-key=<API_KEY></code> ここで `<API_KEY>` は [Datadog API キー][102] です。
- {{< ui >}}Secret Token{{< /ui >}}: このフィールドは空のままにします。
- {{< ui >}}Trigger{{< /ui >}}: `Job events` と `Pipeline events` を選択します。

カスタムの `env` または `service` パラメータを設定するには、Webhook の URL にクエリパラメータを追加します。例: `&env=<YOUR_ENV>&service=<YOUR_SERVICE_NAME>`。

### カスタムタグの設定 {#set-custom-tags}

インテグレーションによって生成されるすべてのパイプラインとジョブのスパンにカスタムタグを設定するには、コンマで区切った `key:value` ペアを含む URL エンコード済みのクエリパラメータ `tags` を URL に追加します。

キーと値のペアにコンマが含まれる場合は、引用符で囲みます。例えば、`key1:value1,"key2: value with , comma",key3:value3` を追加するには、{{< ui >}}Webhook URL{{< /ui >}} に次の文字列を追加する必要があります: `?tags=key1%3Avalue1%2C%22key2%3A+value+with+%2C+comma%22%2Ckey3%3Avalue3`。

[101]: https://docs.gitlab.com/ee/user/project/integrations/webhooks.html
[102]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

## 高度な設定 {#advanced-configuration}

### パイプライン名の設定 {#set-a-pipeline-name}

デフォルトでは、Datadog は GitLab プロジェクトのパスをパイプライン名として使用します。その結果、同じプロジェクトから [`trigger`][33] キーワードでトリガーされたすべてのダウンストリーム (子) パイプラインは、Datadog で同じ名前の下に表示されます。

パイプラインにより意味のある名前を付けるには、`.gitlab-ci.yml` で GitLab の [`workflow:name`][34] キーワードを使用します。例えば、ダウンストリームパイプラインにそれをトリガーしたジョブの名前を付けるには、次のようにします。

```yaml
trigger-job:
  trigger:
    include:
      - local: path/to/child-pipeline.yml
  variables:
    CHILD_PIPELINE_NAME: $CI_JOB_NAME
```

子パイプラインの `.gitlab-ci.yml` (またはそれがインクルードするファイル) で、転送された変数を使用してパイプライン名を設定します。

```yaml
workflow:
  name: '$CHILD_PIPELINE_NAME'
```

**注**: 上記の例ではパイプライン名に変数展開を使用しており、これには GitLab 16.3 以降が必要です。`workflow:name`自体は、プレーンな文字列名の場合、GitLab 15.11 から利用可能です。パイプライン名が Datadog で表示されるのは、パイプラインの Webhook ペイロードに追加された GitLab 16.1 以降です。

### カスタムタグの設定 {#set-custom-tags-1}

GitLab プロジェクトのすべてのパイプラインおよびジョブスパンにカスタムタグを設定して、トレーサビリティを向上させることができます。詳細については、[カスタムタグとメジャー][13]を参照してください。

#### Datadog Teams との統合{#integrate-with-datadog-teams}

パイプラインに関連付けられたチームを表示およびフィルタリングするには、`team:<your-team>` をカスタムタグとして追加します。カスタムタグ名は、[Datadog Teams][16] のチームハンドルと完全に一致している必要があります。

### インフラストラクチャメトリクスとジョブの関連付け{#correlate-infrastructure-metrics-to-jobs}

セルフホスト型の GitLab Runner を使用している場合は、ジョブを実行しているインフラストラクチャとジョブを関連付けることができます。

Datadog では、さまざまな方法でインフラストラクチャとジョブを関連付けることができます。

{{< tabs >}}
{{% tab "オートスケーリングしないエグゼキューター" %}}
GitLab ランナーには、`host:<hostname>` の形式のタグが必要です。タグは、[新しいランナーを登録][1]する際に追加できます。その結果、この方法はランナーが直接ジョブを実行している場合にのみ使用できます。

これには、ジョブを実行するためにインフラストラクチャをオートスケーリングするエグゼキューター(Kubernetes、Docker Autoscaler、Instance エグゼキューターなど)は含まれません。これらのランナーにはタグを動的に追加できないためです。

既存のランナーの場合: 

- GitLab >= 15.8: {{< ui >}}Settings{{< /ui >}} > {{< ui >}}CI/CD{{< /ui >}} > {{< ui >}}Runners{{< /ui >}} に移動し、該当するランナーを編集して、UI からタグを追加します。

- GitLab < 15.8: ランナーの `config.toml` を更新してタグを追加します。または、{{< ui >}}Settings{{< /ui >}} > {{< ui >}}CI/CD{{< /ui >}} > {{< ui >}}Runners{{< /ui >}} に移動して該当するランナーを編集し、UI からタグを追加します。

これらの手順の後、CI Visibility は各ジョブにホスト名を追加します。メトリクスを表示するには、トレースビューでジョブスパンをクリックします。ドロワーに、ホストメトリクスを含む {{< ui >}}Infrastructure{{< /ui >}} という名前の新しいタブが表示されます。

[1]: https://docs.gitlab.com/runner/register/
{{% /tab %}}

{{% tab "Docker Autoscaler" %}}
CI Visibility は、ログベースの相関によって Docker Autoscaler エグゼキューターのインフラストラクチャメトリクスをサポートしています。これを有効にするには、Datadog がジョブとホストを関連付けられるように、GitLab のジョブログがインデックス化され、ログに `Instance <hostname> connected` 形式のメッセージが含まれていることを確認してください。GitLab のジョブログには `datadog.product:cipipeline` タグと `source:gitlab` タグが含まれており、[Log Indexes][2] のフィルターで使用できます。このシナリオでインフラストラクチャデータを表示するには、ユーザーは[ログの読み取りアクセス権][3]も必要です。詳細については、[GitLabジョブとインフラストラクチャメトリクスを関連付けるガイド][1]を参照してください。

[1]: /ja/continuous_integration/guides/infrastructure_metrics_with_gitlab
[2]: /ja/logs/indexes/
[3]: /ja/logs/guide/logs-rbac/
{{% /tab %}}

{{% tab "インスタンス" %}}
CI Visibility は、ログベースの相関によって Instance エグゼキューターのインフラストラクチャメトリクスをサポートしています。これを有効にするには、Datadog がジョブとホストを関連付けられるように、GitLab のジョブログがインデックス化され、ログに `Instance <hostname> connected` 形式のメッセージが含まれていることを確認してください。GitLab のジョブログには `datadog.product:cipipeline` タグと `source:gitlab` タグが含まれており、[Log Indexes][2] のフィルターで使用できます。このシナリオでインフラストラクチャ情報を確認するには、ユーザーにも[ログの読み取りアクセス権][3]が必要です。詳細については、[GitLabジョブとインフラストラクチャメトリクスを関連付けるガイド][1]を参照してください。

[1]: /ja/continuous_integration/guides/infrastructure_metrics_with_gitlab
[2]: /ja/logs/indexes/
[3]: /ja/logs/guide/logs-rbac/
{{% /tab %}}

{{% tab "Kubernetes" %}}
CI Visibility は、Kubernetes エグゼキューターのインフラストラクチャメトリクスをサポートしています。そのためには、Datadog Agent が Kubernetes GitLab インフラストラクチャを監視している必要があります。Kubernetes クラスターに Datadog Agent をインストールするには、[Kubernetes への Datadog Agent のインストール][1]を参照してください。

Datadog Agent の制限により、Datadog Agent の最小収集間隔より短いジョブでは、インフラストラクチャ相関メトリクスが常に表示されるとは限りません。この値を調整するには、[Agent 設定ファイル][2]で `min_collection_interval` を 15 秒未満に設定します。

[1]: /ja/containers/kubernetes/installation/?tab=datadogoperator
[2]: /ja/agent/configuration/agent-configuration-files/
{{% /tab %}}

{{% tab "その他のエグゼキューター" %}}
CI Visibilityは、他のエグゼキューターのインフラストラクチャメトリクスをサポートしていません。
{{% /tab %}}

{{< /tabs >}}

### パイプラインの失敗に関するエラーメッセージの表示{#view-error-messages-for-pipeline-failures}

GitLab パイプラインの実行が失敗した場合、特定のパイプライン実行の {{< ui >}}Errors{{< /ui >}} タブにある各エラーには、GitLab のエラータイプに関連付けられたメッセージが表示されます。

{{< img src="ci/ci_gitlab_failure_reason_new.png" alt="GitLabの失敗理由" style="width:100%;">}}

#### GitLabによって提供されるエラー{#errors-provided-by-gitlab}

エラーメッセージは、GitLab 15.2.0 以降でサポートされています。

GitLab が提供するエラー情報は、`error.provider_message` タグと `error.provider_domain` タグに保存されます。

次の表に、各エラータイプに関連付けられたメッセージとドメインを示します。一覧にないエラータイプには、`Job failed`エラーメッセージと`unknown`エラードメインが適用されます。

| エラータイプ                       | エラードメイン | エラーメッセージ                                              |
|---------------------------------|--------------|------------------------------------------------------------|
| `unknown_failure`                | unknown      | 不明な理由により失敗しました。                            |
| `config_error`                   | user         | CI/CD 設定ファイルのエラーにより失敗しました。          |
| `external_validation_failure`    | unknown      | 外部パイプラインの検証により失敗しました。               |
| `user_not_verified`              | user         | ユーザーが検証されていないため、パイプラインが失敗しました。   |
| `activity_limit_exceeded`        | provider     | パイプラインのアクティビティ制限を超えました。                 |
| `size_limit_exceeded`            | provider     | パイプラインのサイズ制限を超えました。                     |
| `job_activity_limit_exceeded`    | provider     | パイプラインのジョブアクティビティ制限を超えました。             |
| `deployments_limit_exceeded`     | provider     | パイプラインのデプロイメント制限を超えました。              |
| `project_deleted`                | provider     | このパイプラインに関連付けられたプロジェクトが削除されました。    |
| `api_failure`                    | provider     | API の失敗。                                              |
| `stuck_or_timeout_failure`       | unknown      | パイプラインがスタックしているか、タイムアウトしました。                           |
| `runner_system_failure`          | provider     | ランナーシステムの障害により失敗しました。                      |
| `missing_dependency_failure`     | unknown      | 依存関係の欠如により失敗しました。                         |
| `runner_unsupported`             | provider     | サポートされていないランナーにより失敗しました。                         |
| `stale_schedule`                 | provider     | 期限切れのスケジュールにより失敗しました。                             |
| `job_execution_timeout`          | unknown      | ジョブのタイムアウトにより失敗しました。                               |
| `archived_failure`               | provider     | アーカイブされた失敗。                                        |
| `unmet_prerequisites`            | unknown      | 前提条件が満たされていないため失敗しました。                         |
| `scheduler_failure`              | provider     | スケジュールの失敗により失敗しました。                           |
| `data_integrity_failure`         | provider     | データの整合性の問題により失敗しました。                             |
| `forward_deployment_failure`     | unknown      | デプロイメントの失敗です。                                       |
| `user_blocked`                   | user         | ユーザーによってブロックされました。                                          |
| `ci_quota_exceeded`              | provider     | CI クォータを超過しました。                                        |
| `pipeline_loop_detected`         | user         | パイプラインループが検出されました。                                   |
| `builds_disabled`                | user         | ビルドが無効になっています。                                           |
| `deployment_rejected`            | user         | デプロイが拒否されました。                                     |
| `protected_environment_failure`  | プロバイダー     | 環境の障害。                                      |
| `secrets_provider_not_found`     | ユーザー         | シークレットプロバイダーが見つかりません。                                |
| `reached_max_descendant_pipelines_depth` | ユーザー   | 子孫パイプラインの最大数に達しました。                       |
| `ip_restriction_failure`          | プロバイダー     | IP制限エラー。                                   |

### ジョブログの管理 {#manage-job-logs}

#### Logs Analysis {#logs-analysis}

Logs Analysis は、LLM モデルを使用して、GitLab から取得した関連ログに基づき、ジョブの失敗を根本原因ごとに分類します。

詳しくは、[Logs Analysis の使用][28]に関するガイドを参照します。

Logs Analysis は Datadog ではデフォルトで有効ですが、以下の説明に従ってジョブログの転送を設定する必要があります。

PR コメントに Logs Analysis を追加することもできます。[PR コメントの使用][30]に関するガイドを参照します。

Logs Analysis が有効になっていることは、[自動ジョブ再試行][31]の前提条件でもあります。

以下の GitLab バージョンは、Datadog へのジョブログ転送をサポートしています。

* GitLab.com (SaaS)
* GitLab >= 15.3 (セルフホスト): [ジョブログの保存にオブジェクトストレージを使用している][7]場合のみ
* GitLab >= 14.8 (セルフホスト): `datadog_integration_logs_collection` 機能フラグを有効にした場合

GitLab からのジョブログ転送を有効にするには、以下の手順を実行します。

{{< tabs >}}
{{% tab "GitLab.com" %}}
1. GitLab インテグレーションで、[{{< ui >}}Enable job logs collection{{< /ui >}}] チェックボックスを [{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Integrations{{< /ui >}}] > [{{< ui >}}Datadog{{< /ui >}}] からクリックします。
2. [{{< ui >}}Save changes{{< /ui >}}] をクリックします。
{{% /tab %}}

{{% tab "GitLab &gt;&equals; 15.3" %}}
<div class="alert alert-danger">Datadog は、一時的な事前署名付き URL を使用して、GitLab のログの <a href="https://docs.gitlab.com/ee/administration/job_artifacts.html#using-object-storage">オブジェクトストレージ</a>からログファイルを直接ダウンロードします。
つまり、Datadog サーバーがストレージにアクセスするには、そのストレージにネットワーク制限がない必要があります。
<a href="https://docs.gitlab.com/ee/administration/object_storage.html#amazon-s3">エンドポイント</a>が設定されている場合は、一般公開されている URL に解決される必要があります。</div>

1. GitLab インテグレーションで、[{{< ui >}}Enable job logs collection{{< /ui >}}] チェックボックスを [{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Integrations{{< /ui >}}] > [{{< ui >}}Datadog{{< /ui >}}] からクリックします。
2. [{{< ui >}}Save changes{{< /ui >}}] をクリックします。

{{% /tab %}}

{{% tab "GitLab &gt;&equals; 14.8" %}}
<div class="alert alert-danger">Datadog は、一時的な事前署名付き URL を使用して、GitLab のログの <a href="https://docs.gitlab.com/ee/administration/job_artifacts.html#using-object-storage">オブジェクトストレージ</a>からログファイルを直接ダウンロードします。
つまり、Datadog サーバーがストレージにアクセスするには、そのストレージにネットワーク制限がない必要があります。
<a href="https://docs.gitlab.com/ee/administration/object_storage.html#amazon-s3">エンドポイント</a>が設定されている場合は、一般公開されている URL に解決される必要があります。</div>

1. GitLab で `datadog_integration_logs_collection` [機能フラグ][1]を有効にします。これにより、GitLab インテグレーションの [{{< ui >}}Enable job logs collection{{< /ui >}}] チェックボックスが [{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Integrations{{< /ui >}}] > [{{< ui >}}Datadog{{< /ui >}}] の下に表示されます。
2. [{{< ui >}}Enable job logs collection{{< /ui >}}] をクリックします。
3. [{{< ui >}}Save changes{{< /ui >}}] をクリックします。

[1]: https://docs.gitlab.com/ee/administration/feature_flags.html
{{% /tab %}}
{{< /tabs >}}

#### Logs Storage {#logs-storage}

GitLab のバージョンに応じた手順を完了したら、[CI/CD Repository settings][35]に移動し、Datadog の組織レベルまたは対象のリポジトリで Logs Storage を有効にします。

Logs Storage は CI Visibility とは別に課金されます。ログの保持、除外、インデックスは [Log Management][6] で設定します。GitLab ジョブのログは、`datadog.product:cipipeline` タグと `source:gitlab` タグで識別できます。

ジョブログは [Log Management][9] に収集され、CI Visibility の GitLab パイプラインと自動的に関連付けられます。1 GiB を超えるログファイルは切り捨てられます。

GitLab インテグレーションから収集したジョブログの処理については、[プロセッサのドキュメント][17]を参照します。

## 部分パイプラインとダウンストリームパイプラインの表示 {#view-partial-and-downstream-pipelines}

[CI Visibility Explorer][26]で検索クエリをカスタマイズするには、以下のフィルターを使用できます。

{{< img src="ci/partial_retries_search_tags.png" alt="検索クエリに Partial Pipeline:retry を入力した [Pipeline executions] (パイプライン実行) ページ" style="width:100%;">}}

| ファセット名 | ファセットID | 可能な値 |
|---|---|---|
| Downstream Pipeline | `@ci.pipeline.downstream` | `true`、`false` |
| Manually Triggered | `@ci.is_manual` | `true`、`false` |
| Partial Pipeline | `@ci.partial_pipeline` | `retry`、`paused`、`resumed` |

ページの左側にあるファセットパネルを使用して、これらのフィルターを適用することもできます。

{{< img src="ci/partial_retries_facet_panel.png" alt="[Partial Pipeline] ファセットが展開され、[Retry] が選択され、[Partial Retry] ファセットが展開され、[true] が選択されているファセットパネル" style="width:20%;">}}

## Datadog でのパイプラインデータの可視化 {#visualize-pipeline-data-in-datadog}

インテグレーションを正常に設定すると、パイプラインの終了後、[**CI Pipeline List**][4] ページと [**Executions**][5] ページにデータが表示されます。

[{{< ui >}}CI Pipeline List{{< /ui >}}] ページには、各リポジトリのデフォルトブランチのデータのみが表示されます。詳しくは、[CI パイプラインの検索と管理][27]を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/site/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://docs.gitlab.com/ee/user/project/integrations/webhooks.html
[4]: https://app.datadoghq.com/ci/pipelines
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: /ja/logs/guide/best-practices-for-log-management/
[7]: https://docs.gitlab.com/ee/administration/job_artifacts.html#using-object-storage
[8]: https://docs.gitlab.com/ee/administration/feature_flags.html
[9]: /ja/logs/
[10]: /ja/continuous_integration/pipelines/gitlab/?tab=gitlabcom#set-custom-tags
[11]: /ja/continuous_integration/pipelines/gitlab/?tab=gitlabcom#partial-and-downstream-pipelines
[12]: /ja/continuous_integration/pipelines/gitlab/#logs-storage
[13]: /ja/continuous_integration/pipelines/custom_tags_and_measures/?tab=linux
[14]: /ja/continuous_integration/pipelines/gitlab/?tab=gitlabcom#correlate-infrastructure-metrics-to-jobs
[15]: /ja/continuous_integration/pipelines/gitlab/?tab=gitlabcom#view-error-messages-for-pipeline-failures
[16]: /ja/account_management/teams/
[17]: /ja/logs/log_configuration/processors/
[18]: https://about.gitlab.com/
[19]: /ja/glossary/#partial-retry
[20]: /ja/glossary/#manual-step
[21]: /ja/glossary/#queue-time
[22]: /ja/glossary/#approval-wait-time
[23]: /ja/glossary/#pipeline-execution-time
[24]: /ja/glossary/#running-pipeline
[25]: /ja/glossary/#custom-span
[26]: /ja/continuous_integration/explorer
[27]: /ja/continuous_integration/search/#search-for-pipelines
[28]: /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/
[29]: /ja/continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[30]: /ja/continuous_integration/guides/use_ci_jobs_failure_analysis/#using-pr-comments
[31]: /ja/continuous_integration/pipelines/automatic_retries/
[32]: /ja/glossary/#running-job
[33]: https://docs.gitlab.com/ee/ci/yaml/#trigger
[34]: https://docs.gitlab.com/ee/ci/yaml/#workflowname
[35]: https://app.datadoghq.com/ci/settings/ci-cd/repositories