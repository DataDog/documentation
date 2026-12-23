---
aliases:
- /ja/data_streams/kafka/data_collection
description: Kafka Console をセットアップします。これには、前提条件、Agent 構成、およびメッセージの読み取り、トピックの作成、トピックの削除に必要な追加手順が含まれます。
further_reading:
- link: https://www.datadoghq.com/blog/kafka-console/
  tag: ブログ
  text: Kafka Console を使用した、スタックのすべてのレイヤーにおける Kafka に関する問題のトラブルシューティング
title: Kafka Console のセットアップ
---
このページでは、Kafka Console の前提条件とセットアップ手順について説明します。

## 前提条件 {#prerequisites}

### Datadog Agent バージョン {#datadog-agent-version}

Datadog Agent バージョン 7.78 以降が必要です。

### ACL 権限 {#acl-permissions}

Kafka クラスターで ACL を使用している場合、Datadog Agent ユーザーには以下の最小限の権限が必要です。

| リソース名 | リソースタイプ | 操作        |
|---------------|---------------|------------------|
| `kafka-cluster` | `CLUSTER`   | `Describe`       |
| `kafka-cluster` | `CLUSTER`   | `DescribeConfigs` |
| `*`           | `TOPIC`       | `Describe`       |
| `*`           | `TOPIC`       | `DescribeConfigs` |
| `*`           | `GROUP`       | `Describe`       |

## セットアップ {#setup}

[Kafka Consumer][12] インテグレーションで `enable_cluster_monitoring: true` を設定して、Kafka Console を有効にします。

インテグレーションの構成に関する環境固有のガイダンスについては、[Kafka Console セットアップページ][1]に移動し、{{< ui >}}Get Started{{< / ui >}} をクリックします。次に、環境を選択して指示に従います。

{{< img src="data_streams/kafka_setup-2.png" alt="環境選択、セキュリティプロトコル、スキーマレジストリのオプション、および Kubernetes の設定手順を示す Kafka Console セットアップダイアログ" >}}

{{< ui >}}Copy for AI{{< /ui >}} を使用して、セットアップ手順を AI エージェントに直接コピーできます。

## Kafka アクションを有効にする {#enable-kafka-actions}

Kafka アクションを使用すると、Kafka Console からメッセージの読み取り、トピックの作成、トピックの削除を行うことができます。このセクションは、これらのアクションを使用する場合にのみ適用されます。監視のみが必要な場合はスキップしてください。

### Remote Configuration {#remote-configuration}

[Remote Configuration][3] は、次の 3 つのレベルで有効にする必要があります。

1. [組織レベル][5]。
2. [Agent レベル][10]。
3. [API キーレベル][11]。

### 追加の ACL 権限 {#additional-acl-permissions}

Datadog Agent は、各アクションを Kafka クラスター上で実行します。[前提条件](#acl-permissions)に記載されている ACL 権限に加え、使用予定の各アクションの ACL を Agent ユーザーに付与します。

| アクション         | リソース名 | リソースタイプ | 操作 |
|----------------|---------------|---------------|-----------|
| メッセージの読み取り  | `*`           | `TOPIC`       | `Read`    |
| トピックの作成 | `*`           | `TOPIC`       | `Create`  |
| トピックの削除 | `*`           | `TOPIC`       | `Delete`  |

`*` リソース名は、すべてのトピックに対して操作を適用します。アクションを特定のトピックに制限するには、`*` をそれらのトピック名に置き換えます。

### ユーザー権限 {#user-permissions}

各アクションにはユーザー権限が必要です。

| アクション         | 権限                                   |
|----------------|----------------------------------------------|
| メッセージの読み取り  | `Data Streams Monitoring Capture Messages`   |
| トピックの作成 | `Data Streams Monitoring Kafka Create Topic` |
| トピックの削除 | `Data Streams Monitoring Kafka Delete Topic` |

Datadog は、各 Kafka アクションを Data Streams Monitoring カテゴリの [Audit Trail][13] に記録します。各エントリには、ユーザー、トピック、クラスターが含まれます。

<div class="alert alert-warning">トピックを削除すると、トピックとそのすべてのメッセージが完全に削除されます。Kafka トピックを管理するユーザーにのみ <code>Data Streams Monitoring Kafka Delete Topic</code> 権限を付与します。</div>

現在の権限は、[{{< ui >}}Profile{{< /ui >}} ページ][7]で確認できます。権限を有効にするには、既存のロールを編集するか、[{{< ui >}}Roles{{< /ui >}} ページ][8]でロールを作成します。ロールを変更する権限がない場合は、組織の管理者に連絡してください。

{{% collapse-content title="ロールの作成とユーザーへの割り当て" level="h4" expanded=false %}}

#### 1. ロールの作成 {#1-create-a-role}

1. Datadog の [{{< ui >}}Roles{{< /ui >}} ページ][8]に移動します。
2. 右上隅の {{< ui >}}\+ New Role{{< /ui >}} をクリックします。
   <div class="alert alert-info">
   「+ New Role ボタン」の代わりに「読み取り専用」と表示されている場合は、ロールを作成する権限がありません。サポートが必要な場合は、Datadog 管理者に連絡してください。
   </div>
3. ロールのわかりやすい名前を入力します (例:「Kafka Actions Access」)。
4. {{< ui >}}Search Permissions{{< /ui >}} フィールドに、[ユーザー権限](#user-permissions)テーブルの権限名を入力します (例: `Data Streams Monitoring Capture Messages`)。
5. 検索結果から権限を選択し、このロールに対して有効にします。ロールに付与する権限ごとに繰り返します。
6. {{< ui >}}Save{{< /ui >}} をクリックします。
7. ロールのリストを検索して、ロールが正常に作成されたことを確認します。

#### 2. ユーザーへのロール割り当て {#2-assign-the-role-to-users}

1. Datadog の [{{< ui >}}Users{{< /ui >}} ページ][9]に移動します。
2. ロールを割り当てるユーザーを見つけてクリックします。
3. ユーザー詳細パネルで、名前の横にある {{< ui >}}Edit{{< /ui >}} をクリックします。
   <div class="alert alert-info">
   {{< ui >}}Edit{{< /ui >}} ボタンが表示されない場合、ユーザーロールを変更するための管理者権限が必要です。Datadog 管理者に連絡してください。
   </div>
4. 開いたモーダルで {{< ui >}}Roles{{< /ui >}} セクションを探します。
5. 新しく作成したロールをユーザーに追加します。
6. {{< ui >}}Save{{< /ui >}} をクリックします。
7. {{< ui >}}User updated{{< /ui >}} の確認メッセージが表示されることを確認し、変更が成功したことを検証します。

{{% /collapse-content %}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/data-streams/kafka/setup
[3]: /ja/remote_configuration/
[5]: https://app.datadoghq.com/organization-settings/remote-config
[7]: https://app.datadoghq.com/personal-settings/profile
[8]: https://app.datadoghq.com/organization-settings/roles
[9]: https://app.datadoghq.com/organization-settings/users
[10]: /ja/remote_configuration/#enable-remote-configuration
[11]: /ja/account_management/api-app-keys/
[12]: /ja/integrations/kafka-consumer/?tab=containerized
[13]: /ja/account_management/audit_trail/