---
aliases:
- /ja/security_platform/notification_profiles/
- /ja/security_platform/notification_rules/
- /ja/security_platform/notifications/rules/
- /ja/security/notification_profiles/
- /ja/security/notification_rules/
- /ja/security/upcoming_changes_notification_rules/
description: セキュリティ検知ルールがトリガーされた際に、チームや統合先へ自動的に通知する通知ルールを作成します。
further_reading:
- link: /security/detection_rules/
  tag: ドキュメント
  text: セキュリティ検知ルールを探索する
products:
- icon: siem
  name: Cloud SIEM
  url: /security/cloud_siem/
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
- icon: app-sec
  name: App and API Protection
  url: /security/application_security/
- icon: security-workload-security
  name: Workload Protection
  url: /security/workload_protection/
title: 通知ルール
---
{{< product-availability >}}

## 概要 {#overview}

通知ルールとは、セキュリティの問題についてチームに通知するプロセスを自動化するための、定義済みの条件セットです。通知ルールを使用することで、個々の検知ルールごとに通知を手動で設定する必要がなくなります。通知ルールは、重大度、ルールタイプ、ルールタグ、シグナル属性、シグナルタグなどのパラメータを指定することで、幅広いシナリオをカバーするように構成できます。

組織は、検出結果に対して最大1,000件、シグナルに対して最大1,000件の通知ルールを持つことができます。

{{< img src="security/notification-rules-overview-1.png" alt="通知ルールの概要ページ" style="width:100%;" >}}

## 通知ルールの作成 {#create-notification-rules}

通知ルールを作成するには、ルールがトリガーされる条件を指定します。これらの条件には、重大度、検知ルールのタイプ、タグ、属性などの基準を含めることができます。問題が定義された基準に一致すると、ルールは指定された受信者に自動的に通知を送信します。

<div class="alert alert-info">ルールを設定すると、通知ルールの条件に一致する問題のプレビューが [<strong>Preview of Matching Results</strong>](一致する結果のプレビュー) パネルに表示されます。このプレビューは、通知ルールが具体的すぎるか広すぎるかを判断するのに役立ち、最適なカバレッジを得るために基準を適宜調整できます。</div>

1. [**Notification Rules**][1](通知ルール) ページで、{{< ui >}}New Notification Rule{{< /ui >}}をクリックします。
1. 通知ルールの [**Name**](名前) を入力します。ルール名は組織内で一意である必要があります(大文字と小文字は区別されません)。
1. 通知ルールのソースタイプを選択します: 
    - **[Finding](検出結果)**: インフラストラクチャにおける潜在的なセキュリティ上の欠陥。
    - **[Signal](シグナル)**: インフラストラクチャに対する現実の脅威となる疑わしいアクティビティ。
1. 1つ以上の重大度レベルを選択します。
1. 通知ルールをトリガーするために存在する必要があるタグと属性を指定します。
   <div class="alert alert-tip">ステップ 3 で [<strong>Signal</strong>] を選択した場合は、タグを追加すると、完了した <a href="/bits_ai/bits_security_analyst">Bits Security Analyst</a> の調査に関する通知を受け取れます <code>@workflow.bits_investigator.state:*</code>.</div>
1. ステップ 3 で [**Finding**] を選択した場合は、通知の頻度を選択します: 
   - **[Aggregate results over](指定期間の結果を集約)**: このオプションを選択してからリストで期間を選択すると、その期間中の検出について通知を 1 回だけ受け取れます。
   - **[Trigger immediately for each individual issue meeting the criteria](条件を満たす個々の問題ごとに即時トリガー)**: このオプションを選択すると、検出ごとに通知を 1 回受け取れます。<br />**注**: このオプションを選択すると、大量の通知が届く可能性があります。
1. [**Destination**](送信先) で、ルーティングモードを選択します: 
    - **[Manual routing](手動ルーティング)**: {{< ui >}}Add Recipient{{< /ui >}}をクリックし、通知する受信者を指定します。個人やチームなどに通知できます。詳細については、[通知チャネル][2]を参照してください。検出結果に関するルールの場合、インシデントおよびケースのターゲットはサポートされておらず、JiraおよびLinearのターゲットは非推奨となっています。これらを使用する既存のルールは引き続き機能しますが、新しいルールでは使用できません。検出結果に対して自動的にチケットを作成するには、[チケット作成ルール][5]を使用します。ワークフローターゲットは、ステップ 6 で [**Trigger immediately for each individual issue meeting the criteria**] が選択されている場合にのみ使用できます。トライアル組織では、メールアドレスのターゲットを使用できません。
    - **[Dynamic routing](動的ルーティング)** (プレビュー): 検出結果の `team` タグに基づいて、通知を担当チームに自動的にルーティングします。動的にルーティングできない検出結果に対して、[**Fallback Channel**](フォールバックチャネル) を指定します。要件については、[動的ルーティング](#dynamic-routing)を参照してください。<br />**注**: 動的ルーティングは、ステップ 6 で [**Trigger immediately for each individual issue meeting the criteria**] が選択されている場合にのみ利用できます。
   {{% sec-hipaa-limits %}}
1. このルールのテスト通知を送信するには、{{< ui >}}Test Notifications{{< /ui >}}をクリックします。
  1. モーダルで、テストするセキュリティ製品を選択します。
  1. {{< ui >}}Run Test{{< /ui >}}をクリックします。
  1. 動的ルーティングを使用するルールの場合、テスト通知はフォールバックチャネルに送信されます。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

## 通知ルールを管理する{#manage-notification-rules}

### 通知ルールを有効または無効にする{#enable-or-disable-a-notification-rule}

通知ルールを有効または無効にするには、通知ルールカードのスイッチを切り替えます。

### 通知ルールを編集する{#edit-a-notification-rule}

通知ルールを編集するには、通知ルールカードをクリックします。変更が完了したら、{{< ui >}}Save{{< /ui >}}をクリックします。

### 通知ルールを複製する{#clone-a-notification-rule}

通知ルールを複製するには、通知ルールカードの縦三点メニューをクリックし、{{< ui >}}Clone{{< /ui >}}を選択します。

### 通知ルールを削除する{#delete-a-notification-rule}

通知ルールを削除するには、通知ルールカードの縦三点メニューをクリックし、{{< ui >}}Delete{{< /ui >}}を選択します。

## 動的ルーティング{#dynamic-routing}

{{< callout url="https://www.datadoghq.com/product-preview/dynamic-routing-for-security-notifications/" >}}
通知ルールの動的ルーティングはプレビュー版であり、集約されていない検出結果の通知でのみ利用可能です。
{{< /callout >}}

動的ルーティングは、検出結果に付加された`team`タグに基づいて、修復を担当するチームに検出結果の通知を自動的に配信します。これにより、ルールごとに受信者を手動で設定する必要がなくなり、キャッチオール通知チャネルを避けるのに役立ちます。

動的ルーティングは、通知頻度として [**Trigger immediately for each individual issue meeting the criteria**] が選択されている場合にのみ利用でき、シグナル通知では利用できません。

### ルーティングの仕組み{#how-routing-works}

検出結果が通知をトリガーすると、システムは以下のすべての条件を確認します。すべての条件が満たされると、通知はチームの Slack または Microsoft Teams チャネルに配信されます。いずれかの条件が満たされない場合、通知は設定したフォールバックチャネルに送信されます。

| 条件| 説明|
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **チーム設定済み**                               | 検出結果の `team` タグで参照されるチームが [Datadog Teams][3] に存在する必要があります。                                       |
| **チームの Slack または Microsoft Teams チャネルが定義済み** | チームに対して、Datadog Teams で Slack または Microsoft Teams の [通知チャネル][4] が設定されている必要があります。その他の通知ターゲットは、動的ルーティングには使用されません。|
| **検出結果のチームタグ**                           | セキュリティ検出結果には、`team`タグが1つだけ付与されている必要があります。                                                         |

チームに Slack または Microsoft Teams チャネルとその他の通知ターゲットの両方が設定されている場合、通知は Slack または Microsoft Teams チャネルにのみ配信されます。

### フォールバックチャネル{#fallback-channel}

動的ルーティングを有効にする場合は、フォールバックチャネルを指定する必要があります。フォールバックチャネルは、以下のいずれかの場合に通知を受け取ります。

- 検出結果に `team` タグがない、または `team` タグが複数ある場合。
- チームが Datadog Teams に存在しない場合。
- チームには Slack または Microsoft Teams の通知チャネルが設定されていません。

フォールバックチャネルは、テスト通知にも使用されます。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/security/configuration/notification-rules
[2]: /ja/security/notifications/#notification-channels
[3]: /ja/account_management/teams/
[4]: /ja/account_management/teams/#send-notifications-to-a-specific-communication-channel
[5]: /ja/security/automation_pipelines/create_ticket/