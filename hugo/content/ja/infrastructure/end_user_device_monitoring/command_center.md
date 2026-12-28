---
description: Datadog が従業員のデバイス群全体で検出した問題を確認し、作業項目としてチームに振り分けます。
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: ドキュメント
  text: End User Device Monitoring
- link: /infrastructure/end_user_device_monitoring/setup/
  tag: ドキュメント
  text: End User Device Monitoring のセットアップ
- link: /bits_ai/bits_investigation/
  tag: ドキュメント
  text: Bits Investigation
- link: https://www.datadoghq.com/blog/end-user-device-monitoring/
  tag: ブログ
  text: Datadog End User Device Monitoring による従業員のデバイスの監視とトラブルシューティング
title: Command Center
---
{{< callout url="https://www.datadoghq.com/product-preview/end-user-device-monitoring/" btn_hidden="false" >}}
Command Center はプレビュー版です。登録するには、<b>[Request Access](アクセスをリクエスト)</b>をクリックします。
{{< /callout >}}

## 概要 {#overview}

エンドポイントの問題が複数のデバイスに広がっている場合、その原因はハードウェア、ソフトウェアのアップデート、ネットワークの状態、または SaaS プロバイダーである可能性があります。原因の特定には、多くの場合、デバイスのメトリクス、アプリケーションログ、ネットワークデータを複数のツールにわたって関連付ける必要があります。

Command Center は、従業員のデバイスとエンドポイントの健全性を管理する IT チーム向けの End User Device Monitoring の機能です。個別のサポートチケットを通じて広範囲の問題を知るのではなく、デバイス群全体で現在発生している問題を可視化するため、どこに注力すべきかがわかります。Command Center は、次のような問題を検出します。

- **ネットワークと SaaS のパフォーマンス**: ホームネットワーク、企業インフラ、ISP、VPN エンドポイント、または SaaS プロバイダーに起因する速度低下。
- **デバイスとアプリケーションの健全性**: ソフトウェアアップデート後の機能低下、不具合のあるリリースによる度重なるクラッシュ、または構成変更によるパフォーマンスの問題。

Command Center はデバイス群全体を継続的に評価し、Datadog は新しい問題の種類を随時追加します。これは [Bits Investigation][2] を基盤として動作します。モニターが異常を検知すると、Bits Investigation は通常なら担当者が行う診断手順を実行し、デバイスのパフォーマンス、ネットワークの状態、アプリケーションの動作にわたるシグナルを関連付けます。Datadog は、調査で確かな結論が得られた場合にのみ問題を作成します。類似の未解決の問題が存在する場合、Datadog は重複する問題を作成せず、既存の問題を更新します。

Command Center は [Work Management][1] に基づいて構築されており、専用の **End User Devices** プロジェクトタイプを使用します。各問題は作業項目であるため、根本原因の確認、担当者の割り当て、優先度の設定を行い、検出から解決まで問題を追跡できます。各作業項目には以下が含まれます。

- 問題の範囲や影響を受けるデバイスなど、問題を要約したタイトルと説明
- 根本原因分析と、実行されたチェックおよび Bits Investigation がどのように結論に達したかを示す調査トレイルを含む Bits Investigation
- インシデントの起票、ワークフローのトリガー、チームへの通知など、推奨される次のステップ

## 前提条件 {#prerequisites}

- [End User Device Monitoring のセットアップ][5]を行い、Datadog Agent が従業員のデバイスからデータを送信するようにします。
- ロールには、**End User Devices Read** (`end_user_devices_read`)、**Work Items Read** (`cases_read`)、および **Work Items Write** (`cases_write`) の権限が必要です。詳細については、[Permissions][6] を参照します。

## 開始する {#get-started}

1. プレビューへのアクセスをリクエストします。
2. リクエストが承認されたら、[Command Center の使用](#use-command-center)の手順に従って通知を設定し、問題を確認します。

## Command Center の使用 {#use-command-center}

### Command Center を開く {#open-command-center}

Datadog で [End User Devices summary](エンドユーザーデバイスの概要)[7] に移動し、Command Center を開きます。

### 通知の設定 {#set-up-notifications}

Datadog がデバイス群全体の問題を特定した際にチームに通知されるよう、通知ルールを作成します。

1. Datadog で **[Work Management]** に移動し、**[End User Devices](エンドユーザーデバイス)** プロジェクトを選択します。
2. **[Settings](設定)** に移動します。
3. **[Notifications](通知)** をクリックし、**[Create notification rule](通知ルールを作成)** をクリックします。
4. **[When there are any of the following updates](次のいずれかの更新がある場合)** で、**[On work item created](作業項目の作成時)** を選択します。
5. 使用する通知プラットフォームを選択します。
6. ルールを保存します。

ルールを保存すると、Datadog が新しい問題の作業項目を作成するたびに、チームに通知が届きます。

### 問題の確認と管理 {#review-and-manage-issues}

End User Devices プロジェクトの各新しい作業項目は、Datadog が検出した問題を表しています。各作業項目に対して、以下の操作が可能です。

- タイトル、説明、および根本原因分析を含む Bits Investigation を確認します。
- 調査に関するフィードバックを提供します。
- 作業項目を所有者に割り当てます。
- 優先度とステータスを変更します。

## 作業項目と Jira または ServiceNow の同期 {#sync-work-items-with-jira-or-servicenow}

必要に応じて、作業項目を Jira または ServiceNow に同期します。お使いのツールに合わせて以下の手順に従います。

- [Jira][3]
- [ServiceNow][4]

## トラブルシューティング {#troubleshooting}

### 同じ問題が複数回表示される {#an-issue-appears-more-than-once}

Datadog が類似した未解決の問題を検出した場合、新しい問題を作成する代わりにその問題を更新します。似たような問題が表示される場合、Datadog はそれぞれに対して異なる根本原因を特定している可能性があります。各作業項目の Bits Investigation における根本原因分析を比較します。

### デバイス上の問題が検出されない {#an-issue-on-your-devices-isnt-detected}

Command Center は一連の問題タイプを検出しますが、Datadog は今後も対象を拡大していきます。デバイスに影響を及ぼす問題が問題として表示されない場合、Command Center はその種の問題を検出できない可能性があります。デバイスのメトリクス、ログ、イベントなど、End User Device Monitoring の他のデータを使用して調査します。

### Command Center または End User Devices プロジェクトが表示されない {#you-cant-see-command-center-or-the-end-user-devices-project}

ご自身のロールに **End User Devices Read**、**Work Items Read**、および **Work Items Write** の権限があることを確認してください。詳細については、[Permissions][6] を参照します。適切な権限があるにもかかわらず Command Center が表示されない場合は、組織がプレビュー版にアクセスできることを確認してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/incident_response/work_management/
[2]: /ja/bits_ai/bits_investigation/
[3]: /ja/incident_response/work_management/notifications_integrations/#jira
[4]: /ja/incident_response/work_management/notifications_integrations/#servicenow
[5]: /ja/infrastructure/end_user_device_monitoring/setup/
[6]: /ja/infrastructure/end_user_device_monitoring/setup/#permissions
[7]: https://app.datadoghq.com/end-user-devices/summary