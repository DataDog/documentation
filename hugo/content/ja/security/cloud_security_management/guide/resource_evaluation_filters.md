---
further_reading:
- link: /security/cloud_security_management/guide
  tag: ドキュメント
  text: Cloud Security ガイド
- link: /security/cloud_security_management/setup
  tag: ドキュメント
  text: Cloud Security のセットアップ
title: フィルターを使用して評価からリソースを除外する
---
リソースタグを使用して、Cloud Security の評価対象にリソースを含めるか除外するかを指定するフィルターを作成できます。フィルターは、`key:value` ペアのカンマ区切りリストとして指定する必要があります。

**注**:

- リソース評価フィルターは、クラウドインテグレーションがスキャンするクラウドリソースでのみ使用できます。
- タグはリソースに直接適用されている必要があります。フィルターは、Datadog で追加されたユーザータグを考慮しません。

| 形式                       | 値        |
|------------------------------|--------------|
| 許可リスト                    | `key:value`  |
| ブロックリスト                    | `!key:value` |
| 単一文字のワイルドカード    | `?`          |
| 複数文字のワイルドカード | `*`          |

許可リストを使用すると、Cloud Security による評価対象とするためにリソースに適用する必要があるタグを指定できます。許可リストのタグは OR ステートメントとして評価されます。つまり、リソースが評価されるためには許可リストのタグのうち少なくとも 1 つが存在する必要があります。対照的に、ブロックリストのタグは AND ステートメントとして評価され、許可リストのタグよりも優先されます。

**例**:

- `!env:staging` は、`env:staging` タグを持つリソースを除外します。
- `datadog:monitored, env:prod*`は、これらのタグのうち少なくとも 1 つを持つリソースを評価します。
- `!env:staging, !testing`は、`env:staging` タグと `testing` タグの両方を持つリソースを除外します。
- `datadog:monitored, !region:us-east1`は、`region:us-east1` タグが適用されていない限り、`datadog:monitored` タグを持つリソースを評価します。

## 評価からクラウドリソースを除外する {#exclude-cloud-resources-from-evaluation}

{{< tabs >}}
{{% tab "AWS" %}}

1. [**Cloud Security セットアップ**ページ][1]で、**Cloud Integrations** をクリックします。
1. **AWS** セクションを展開し、リソース評価フィルターを作成するアカウントをクリックします。そのアカウントの構成オプションを含むサイドパネルが開きます。
1. **Evaluation Filters** の下にある**特定のリソースに制限する**をクリックします。次に、**リソースタグを追加**をクリックし、必要に応じて `key:value` タグを追加し、**保存**をクリックします。

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Azure" %}}

1. [**Cloud Security セットアップ**ページ][1]で、**Cloud Integrations** をクリックします。
1. **Azure** セクションを展開し、リソース評価フィルターを作成するサブスクリプションをクリックします。そのサブスクリプションの構成オプションを含むサイドパネルが開きます。
1. **Evaluation Filters** の下にある**特定のリソースに制限する**をクリックします。次に、**リソースタグを追加**をクリックし、必要に応じて `key:value` タグを追加し、**保存**をクリックします。

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "Google Cloud" %}}

1. [**Cloud Security セットアップ**ページ][1]で、**Cloud Integrations** をクリックします。
1. **GCP** セクションを展開し、リソース評価フィルターを作成するプロジェクトをクリックします。そのプロジェクトの構成オプションを含むサイドパネルが開きます。
1. **Evaluation Filters** の下にある**特定のリソースに制限する**をクリックします。次に、**リソースタグを追加**をクリックし、必要に応じて `key:value` タグを追加し、**保存**をクリックします。

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{% tab "OCI" %}}

1. [**Cloud Security セットアップ**ページ][1]で、**Cloud Integrations** をクリックします。
1. **OCI** セクションを展開します。
1. **リソース評価フィルター**の下にある**プラス** (+) アイコンをクリックします。
1. 許可リストまたはブロックリストに追加するタグの `key:value` ペアのカンマ区切りリストを入力します。
1. **保存**をクリックします。

[1]: https://app.datadoghq.com/security/configuration/csm/setup

{{% /tab %}}
{{< /tabs >}}

## Datadog Agent を使用して評価からコンテナを除外する {#exclude-containers-from-evaluation-using-the-datadog-agent}

セキュリティモニタリングからコンテナを除外するように Datadog Agent を構成する方法については、[コンテナディスカバリー管理][1]を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/containers/guide/container-discovery-management/#security-configuration