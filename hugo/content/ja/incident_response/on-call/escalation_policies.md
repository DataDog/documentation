---
aliases:
- /ja/service_management/on-call/escalation_policies/
further_reading:
- link: /incident_response/on-call/
  tag: ドキュメント
  text: Datadog On-Call
title: エスカレーションポリシー
---
Datadog On-Call のエスカレーションポリシーにより、Page に迅速に対応できます。Page は、設定された時間内に確認されない場合、定義済みのステップに従ってエスカレーションされます。

Datadog は、[チームを On-Call にオンボード][1]する際にデフォルトのエスカレーションポリシーを作成します。

## 新しいエスカレーションポリシーを作成する {#create-a-new-escalation-policy}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_2.png" alt="エスカレーションポリシーのサンプル。" style="width:100%;" >}}

1. [[**On-Call**] > [**Escalation Policies**](エスカレーションポリシー)][2] に移動します。
1. [[**+ New Escalation Policy**](新しいエスカレーションポリシー)][3] を選択します。
1. エスカレーションポリシーの [**Name**](名前) を入力します。例: _Payment's Escalation Policy_。
1. このエスカレーションポリシーを所有する [**Teams**](チーム) を選択します。
1. 各エスカレーションステップについて:
	   1. 通知先を決定します。個々のユーザー、チーム、またはスケジュールでオンコール担当になっているユーザーを指定できます。
	   1. 次の通知方法から 1 つを選択します: `Notify All`、`Round Robin`。詳細は[エスカレーションポリシーの通知タイプ](#escalation-policy-step-notification-types)を参照してください。
	   1. 次の階層にエスカレーションされるまでに、受信者が Page を確認できる時間を分単位で指定します。
   たとえば、以下の設定では、Page がトリガーされると現在のオンコール担当者に通知されます。John が 5 分以内に Page を確認しない場合、Jane Doe にエスカレーションされます。
   {{< img src="incident_response/on-call/escalation_policies/escalation_policy_2_steps_v2.png" alt="スケジュール上のオンコール担当者に通知し、5 分以内に Page が確認されなければ Jane Doe にエスカレーションするよう設定されたエスカレーションポリシーです。" style="width:100%;" >}}
1. 誰も Page を確認しない場合に、ステップを繰り返す回数を設定します。
1. すべてのルールと繰り返しを実行した後、Datadog が自動的に Page のステータスを [**Resolved**](解決済み) に更新するかどうかを選択します。

## エスカレーションポリシーのステップ通知タイプ{#escalation-policy-step-notification-types}
エスカレーションポリシーの各ステップで、標準の`Notify All`動作を維持するか、`Round Robin`を選択することができます。
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notification_type.png" alt="エスカレーションポリシー作成時の通知タイプセレクター" style="width:100%;" >}}

### [Notify all (default)](全員に通知 (デフォルト)) {#notify-all-default}
ステップのすべてのターゲットに同時に通知します。

たとえば、ステップに個々のユーザー、3 人のメンバーからなるチーム、およびスケジュールが含まれている場合、個々のユーザー、3 人のチームメンバー全員、およびスケジュールのオンコールユーザーという計 5 人に通知が送信されます。

### [Round robin](ラウンドロビン) {#round-robin}
複数のターゲット (ユーザー、スケジュール、チーム) 間で Page を順番に自動的に割り当て、負荷を均等に分散させます。

たとえば、50 人のサポートチームがある場合、チームを 10 人ずつの 5 つのスケジュールに分割し、以下のポリシーを設定して負荷を均等に分散させることができます。
- Page A → Support Schedule Group 1
- Page B → Support Schedule Group 2
- Page C → Support Schedule Group 3
- Page D → Support Schedule Group 4
- Page E → Support Schedule Group 5
- Page F → Support Schedule Group 1
- Page G → Support Schedule Group 2

#### エスカレーションの動作 {#escalation-behavior}
ラウンドロビンモードでは、Pageが所定の時間内に確認されなかった場合でも、通知先はラウンドロビンの順番で次の担当者に切り替わりません。その代わり、ポリシーの次のステップにエスカレーションされます。

Page をラウンドロビンの次のターゲットに送信するには、エスカレーションポリシーでラウンドロビンステップを 1 つだけ使用し、ターゲットの数と同じ回数以上繰り返すように設定します。

## エスカレーションポリシーのステップターゲット {#escalation-policy-step-targets}
エスカレーションポリシーの各ステップでは、個々のユーザー、チーム全体、またはスケジュールでオンコール担当になっているユーザーに通知できます。

### スケジュール {#schedules}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_schedule.png" alt="スケジュールに通知するエスカレーションポリシーのステップ例。" style="width:100%;" >}}

エスカレーションポリシーでは、定義済みのスケジュールに従ってオンコール担当者に通知できます。システムはスケジュールを確認し、インシデント発生時にオンコール担当となっているユーザーまたはグループに通知します。スケジュールを使用する利点は以下の通りです。

- 異なるタイムゾーンのオンコール担当者にアラートをルーティングし、24/7 の対応体制を維持する。
- 階層化されたサポートに対応し、シフトごとに異なる緊急度レベルを処理する。
- オンコール担当が交代制のチームに対して動的に通知を行い、常に適切な担当者に Page が送信されるようにする。

特定のスケジュールでオンコール担当者が不在の場合、エスカレーションステップはスキップされ、プロセスは遅延や中断なく進行します。UI(ユーザーインターフェース) にはスキップされたエスカレーションが表示されます。

{{< img src="incident_response/on-call/escalation_policies/escalation_policy_schedule_skipped.png" alt="オンコール担当者が不在のためにエスカレーションがスキップされたエスカレーションポリシーの例。" style="width:100%;" >}}

### ユーザー {#users}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_user.png" alt="エスカレーションポリシーでユーザーを指定するエスカレーションポリシーの例。" style="width:100%;" >}}

エスカレーションポリシーに特定のユーザーを含めることで、Page が発生した際に重要な担当者に確実に通知できます。ユーザーを直接呼び出す一般的なユースケースは以下の通りです。

- 専門知識を必要とする重大なインシデントについて、シニアエンジニアに通知する。
- 顧客に影響するインシデントが発生した場合に、プロダクトマネージャーやディレクターに通知する。
- 主要な連絡先が対応できない場合に、バックアップの担当者にアラートをルーティングする。

### チーム {#teams}
{{< img src="incident_response/on-call/escalation_policies/escalation_policy_notify_team.png" alt="チーム全体に通知するエスカレーションポリシーのサンプル。" style="width:100%;" >}}

チーム全体を呼び出す一般的なユースケースは以下の通りです。

- 複数のシステムに影響が及び、さまざまなチームメンバーが解決に貢献できる可能性があるインシデント。
- インフラ関連のインシデントについて、DevOpsチームにエスカレーションする。
- エンジニアリングチームやセキュリティチームのすべての関連メンバーに、重大な障害が発生したことを確実に通知する。

## 制限事項 {#limitations}

- 最大エスカレーションステップ数: 10
- エスカレーションステップごとの通知ターゲット (個人、チーム、またはスケジュール) の最大数: 10
- 次のステップにエスカレーションするまでの最小時間: 1 分

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/incident_response/on-call/teams
[2]: https://app.datadoghq.com/on-call/escalation-policies
[3]: https://app.datadoghq.com/on-call/escalation-policies/create