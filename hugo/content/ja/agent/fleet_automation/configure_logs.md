---
description: Fleet Automation を使用して、カスタムログ収集をリモートで大規模に構成します。
further_reading:
- link: /agent/fleet_automation/
  tag: ドキュメント
  text: Fleet Automation
- link: /agent/fleet_automation/configure_integrations/
  tag: ドキュメント
  text: エージェント統合の構成
- link: /agent/fleet_automation/configure_agents/
  tag: ドキュメント
  text: エージェントの構成
- link: /api/latest/fleet-automation/
  tag: ドキュメント
  text: Fleet Automation API
- link: /agent/logs/
  tag: ドキュメント
  text: ホストエージェントのログ収集
- link: /logs/guide/log-collection-troubleshooting-guide/
  tag: ドキュメント
  text: ログ収集のトラブルシューティングガイド
title: カスタムログの構成
---
[Fleet Automation][2] を使用して、エージェントの [カスタムログ収集][4] 設定をリモートで大規模に管理します。`conf.d` 構成ファイルをホストごとに編集する代わりに、ホスト情報やタグで変更の範囲を指定し、一致するすべてのエージェントに一度にデプロイします。デプロイする前に、対象となる各エージェントの構成差分を確認します。

## 前提条件 {#prerequisites}

-  組織とエージェントが使用する API キーで [リモート構成][1] が有効になっていること。どちらもデフォルトで有効になっています。
-  エージェントのバージョンが 7.76 以降であること。エージェントをアップグレードするには、[エージェントのアップグレード][5] を参照します。
-  Linux VM (インストールスクリプトまたは Ansible Datadog Role でインストール済み)または Windows VM。
-  対象のエージェントでログ収集が有効になっていること(`logs_enabled: true` の `datadog.yaml`)。Fleet Automation はいずれの場合も構成ファイルをデプロイしますが、ログ収集が有効になるまでエージェントはログの収集を開始しません。[ホストエージェントのログ収集][8] を参照します。

<div class="alert alert-info">
コンテナ化されたワークロードのエージェントでカスタムログを構成することはサポートされていません。コンテナ化された環境については、<a href="/containers/kubernetes/log/">Kubernetes ログ収集</a>を参照します。
</div>

## 複数のエージェントでのカスタムログの構成{#configure-custom-logs-across-multiple-agents}

1. Fleet Automation で、[{{< ui >}}Configuration{{< /ui >}}][2] タブを開き、{{< ui >}}Configure Agents{{< /ui >}} をクリックします。
1. 構成の対象範囲を指定し、対象のエージェントを選びます。ホスト情報やタグでフィルタリングして、特定のグループを対象にします。
1. {{< ui >}}Custom Logs{{< /ui >}}を選択します。
1. 操作を選択します（詳細については、[構成変更の適用方法](#how-configuration-changes-are-applied)を参照してください）。

    - {{< ui >}}Add New{{< /ui >}}.新しい構成ファイルのファイル名を指定し、案内に従って構成を入力します。ログ収集フィールドの説明については、[カスタムログ収集][4] を参照します。{{< ui >}}Tags{{< /ui >}} フィールドを使用して、収集されたログに [タグ][6] を付与します。{{< ui >}}\+ Add Log Collection{{< /ui >}} をクリックして、ログ収集設定をさらに追加します。
    - {{< ui >}}Edit & Replace{{< /ui >}}.{{< ui >}}Select a File{{< /ui >}} をクリックして置き換える構成ファイルを選択し、ログ収集設定を更新します。
    - {{< ui >}}Delete{{< /ui >}}.{{< ui >}}Select a File to Delete{{< /ui >}} をクリックします。

    <div class="alert alert-tip">ログ収集設定を入力する際は、<strong>Visual</strong> モードと <strong>YAML</strong> モードを切り替えます。<strong>YAML</strong> モードを使用して、YAML を直接貼り付けます。</div>

    <div class="alert alert-tip">変更が特定のエージェントにどう影響するかを確認するには、<strong>Configuration Summary</strong> パネルで構成の差分をプレビューします。</div>

1. デプロイ計画を確認します。Fleet Automation は影響を受ける各エージェントの構成差分を生成するため、正確な変更内容を検証できます。
1. {{< ui >}}Deploy Configuration{{< /ui >}} をクリックしてデプロイを開始します。[デプロイメントページ][3] で進捗状況を追跡します。

## 構成変更の適用方法{#how-configuration-changes-are-applied}

各操作では、エージェント上のカスタムログ収集への変更を異なる方法で適用します。

- {{< ui >}}Add New{{< /ui >}}: 新しい構成ファイルをデプロイします。

- {{< ui >}}Edit & Replace{{< /ui >}}: 構成ファイル全体を置き換えます。更新には、設定したい値をすべて含めます。省略した値はすべて削除されます。

- {{< ui >}}Delete{{< /ui >}}: 対象のエージェントから構成ファイルを削除します。

## ログ収集の確認{#verify-log-collection}

構成をデプロイした後は、次の手順を実行します。

1. [Fleet Automation][9] で、対象のエージェントのいずれかの詳細ページを開きます。
1. {{< ui >}}Configuration{{< /ui >}} タブで、新規または更新されたカスタムログ構成ファイルがエラーステータスなしで一覧に表示されていることを確認します。これは、構成が正常にプッシュされ、適用されたことを意味します。

デプロイは成功したもののログが届かない場合は、[ログ収集のトラブルシューティングガイド][7] を参照します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/guide/setup_remote_config
[2]: https://app.datadoghq.com/fleet/agent-management
[3]: https://app.datadoghq.com/fleet/deployments
[4]: /ja/agent/logs/?tab=tailfiles#custom-log-collection
[5]: /ja/agent/fleet_automation/upgrade_agents/
[6]: /ja/getting_started/tagging/assigning_tags/
[7]: /ja/logs/guide/log-collection-troubleshooting-guide/
[8]: /ja/agent/logs/
[9]: https://app.datadoghq.com/fleet