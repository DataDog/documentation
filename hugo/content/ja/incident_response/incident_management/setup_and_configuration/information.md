---
aliases:
- /ja/service_management/incident_management/incident_settings/information/
- /ja/incident_response/incident_management/incident_settings/information
title: 情報
---
## 概要 {#overview}

[Incident Settings Information][1](インシデント設定情報)ページから、インシデントのステータスと重大度をカスタマイズし、プライベートインシデント、テストインシデント、タイムスタンプの上書きなど、主要なインシデント機能を有効にできます。

## 重大度レベル {#severity-levels}

 {{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_severity_levels.png" alt="インシデント設定でカスタマイズ可能な重大度レベル" style="width:100%;" >}}

重大度レベル設定を使用して、以下の操作を行います。

1. 最も深刻な重大度を`SEV-0`または`SEV-1`として定義します（デフォルトは`SEV-1`）
2. 重大度のサブラベルをカスタマイズします(**デフォルト:**重大、高、中、低、軽微)
3. 重大度の説明をカスタマイズします
4. リストの下部から重大度を追加または削除します（最小1つ、最大10個）
5. [Unknown](不明)の重大度を有効にします

**注**: [通知ルール][2]で参照されている重大度を削除しようとすると、削除するかどうかの確認を求められます。続行を選択すると、影響を受ける通知ルールは有効ではなくなるため、無効化されます。重大度を削除したり、開始時の重大度を変更したりしても、[Incident Management Analytics][3]のクエリは自動的に更新されません。

<!-- vale Datadog.words_case_insensitive = NO -->
## ライフサイクル {#status-levels}
<!-- vale Datadog.words_case_insensitive = YES -->

各インシデントタイプのステータスを設定して、対応者が対応手順を追跡できるようにします。各ステータスは3つのカテゴリのいずれかに属します。

[**Live**](ライブ)
: 対応が進行中です。たとえば、[**Investigating**](調査中)と[**Monitoring**](監視中)を追加すると、インシデントがオープンな間、対応者が進捗状況を示せます。

[**Resolved**](解決済み)
: 即時の対応が完了しました。解決後にフォローアップ作業を継続できます。

[**Completed**](完了)
: インシデント後のすべての作業が完了しました。このオプションのカテゴリを使用して、フォローアップがいつ完了したかを追跡します。

{{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_lifecycle.png" alt="[Incident Settings]の[Live]カテゴリに[Investigating]と[Monitoring]が表示されています。" style="width:100%;" >}}

### カスタムステータスを追加{#add-a-custom-status}

ステータスを設定するには、**Incident Settings Write**権限が必要です。

<!-- vale Datadog.words_case_insensitive = NO -->
1. [Incident Settings][7](インシデント設定)に移動します。
2. [**Incident Types**](インシデントタイプ)で、設定するインシデントタイプを選択します。
3. [**Information**](情報)タブで、[**Lifecycle**](ライフサイクル)に移動し、[**Add Status**](ステータスの追加)をクリックします。
4. [**Status Name**](ステータス名)と、対応者にそのステータスを使用するタイミングを伝える[**Description**](説明)を入力します。
5. [**Category**](カテゴリ)と[**Color**](色)を選択します。
6. (任意) [**Live**]ステータスの場合は、[**Set As Default**](デフォルトに設定)をオンにすると、このタイプの新しいインシデントを宣言する際にそのステータスが使用されます。
7. [**Save**](保存)をクリックします。ステータスは選択したカテゴリの下に表示されます。
<!-- vale Datadog.words_case_insensitive = YES -->

{{< img src="/incident_response/incident_management/setup_and_configuration/add-custom-incident-status.png" alt="ステータス名を[Monitoring]、カテゴリを[Live]に設定した[Add Status]フォーム。" style="width:70%;" >}}

インシデントがステータスに移行したときにワークフローを実行するには、[インシデント自動化][8]を設定します。対応者がステータスを変更する際に必要な情報を収集するには、[移行フォーム][9]を設定します。

### 既存のステータスを管理 {#manage-existing-statuses}

[**Reorder**](並べ替え)をクリックして、カテゴリ内のステータスの順序を変更します。ステータスを無効にすると、対応者はそれを選択できなくなります。すでにそのステータスにあるインシデントは、そのステータスのまま維持されます。

インシデントで使用されていない場合に限り、組み込みまたはカスタムのステータスを削除できます。デフォルトのステータスを削除するには、まず別の[**Live**]ステータスをデフォルトに設定します。[**Live**]カテゴリと[**Resolved**]カテゴリのそれぞれで、少なくとも 1 つの有効なステータスを維持してください。

ステータスを無効化または削除する前に、それを参照している[インシデント自動化][8]を確認してください。そのステータスを参照している[通知ルール][2]と[Incident Management Analytics][3]のクエリを手動で更新します。

## ヘルパーテキスト {#helper-text}

{{< img src="/incident_response/incident_management/setup_and_configuration/settings_info_helper_text.png" alt="インシデント宣言時のヘルパーテキスト設定" style="width:100%;">}}

ヘルパーテキストは[Incident Creation Modal][4](インシデント作成モーダル)の横に表示され、対応者がインシデントをどのように定義すべきかを理解するのに役立ちます。

ヘルパーテキストでは Markdown を使用して、インデント付きリスト、書式設定されたテキスト、他のリソースへのハイパーリンクを追加できます。

## プライベートインシデント（インシデントの可視性） {#private-incidents-incident-visibility}

_デフォルト: 無効_

インシデントの**可視性**は、Datadog 組織内のどのユーザーがそのインシデントを閲覧できるかを決定します。インシデントの可視性が[**organization**](組織)の場合、**Incidents Read**権限を持つすべてのユーザーがそのインシデントを閲覧できます。インシデントの可視性が[**private**](プライベート)の場合、そのインシデントの対応者、または**Private Incidents Global Access**権限を持つユーザーのみが閲覧できます。

[Datadog Incidents page][5](Datadog インシデントページ)では、左側の[**Visibility**](可視性)ファセットを使用してプライベートインシデントを検索できます。インシデントの[通知ルール][2]を定義する際に、インシデントの可視性に関する条件を追加することもできます。

### セキュリティインシデントを運用インシデントから分離する {#separate-security-incidents-from-operational-incidents}

セキュリティインシデントを運用インシデントと分けて管理するには、それら専用のインシデントタイプを作成します。各インシデントタイプには独自の設定とインシデント自動化があるため、セキュリティインシデントにのみ適用されるワークフローを実行できます。

インシデントタイプには独自のアクセス制御はありません。機密性の高いインシデントを閲覧できるユーザーを制限するには、それらをプライベートインシデントとして宣言します。

### Slackでのプライベートインシデント {#private-incidents-in-slack}

プライベートインシデントを宣言すると、Datadogはパブリックチャンネルの代わりにプライベートSlackチャンネルを作成します。

インシデントをプライベートに変換すると、Datadogは既存のインシデントチャンネルをアーカイブし、新しいプライベートチャンネルを作成して、既存のすべてのレスポンダーをそのチャンネルに追加します。

Slackでインシデントをプライベートに変換するには、`/datadog incident private`を使用します。

## インシデントの削除 {#incident-deletion}

_デフォルト: 無効_

インシデントタイプに対してインシデントの削除が有効になっている場合、**Incidents Write**権限を持つユーザーは、そのインシデントタイプのインシデントを削除できます。

インシデントを削除すると、そのインシデントはインシデント分析に影響を与えなくなり、どのユーザーもアクセスできなくなります。削除されたインシデントは復元できません。

## ステータスタイムスタンプの上書き {#override-status-timestamps}

_デフォルト: 無効_

インシデントタイプでタイムスタンプの上書きが有効になっている場合、**Incidents Write**権限を持つユーザーは、そのインシデントタイプのインシデントでタイムスタンプの上書きを定義できます。

有効にすると、インシデントの `declared`、`detected`、および `resolved` のタイムスタンプを上書きする設定を定義できます。詳細については、[Incident Analytics][3] を参照します。

## テストインシデント {#test-incidents}

_デフォルト: 無効_

インシデントタイプでテストインシデントが有効になっている場合、**Incidents Write** 権限を持つすべてのユーザーが、そのインシデントタイプのテストインシデントを宣言できます。

テストインシデントは、紫色のバナーで視覚的に区別されます。デフォルトでは、テストインシデントはインシデント検索に表示されず、自動化や通知ルールを実行せず、分析にも影響しません。宣言者は、宣言時にこれらの機能を有効にできます。

詳細については、[テストインシデントの使用][6] を参照します。

[1]: https://app.datadoghq.com/incidents/settings#Information
[2]: /ja/incident_response/incident_management/setup_and_configuration/notification_rules
[3]: /ja/incident_response/incident_management/analytics_and_reporting
[4]: /ja/incident_response/incident_management/#from-the-incidents-page
[5]: https://app.datadoghq.com/incidents
[6]: /ja/incident_response/incident_management/guides/test_incidents
[7]: https://app.datadoghq.com/incidents/settings
[8]: /ja/incident_response/incident_management/setup_and_configuration/automations
[9]: /ja/incident_response/incident_management/setup_and_configuration/transition_forms