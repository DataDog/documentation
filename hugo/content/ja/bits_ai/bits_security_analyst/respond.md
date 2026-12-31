---
description: Bits Security Analyst の調査に対し、ノイズの多いルールを調整し、緩和アクションを実行し、カスタム緩和ワークフローを使用して対応します。
further_reading:
- link: /bits_ai/bits_security_analyst/configure#connect-services-for-mitigation-actions
  tag: ドキュメント
  text: 緩和アクション用サービスの接続
- link: /security/suppressions
  tag: ドキュメント
  text: 抑制
title: Bits Security Analyst による対応
---
## 概要 {#overview}

Bits Security Analyst が判定を下すと、調査の [**Suggested Next Steps**](推奨される次のステップ) セクションで対応方法が提案されます。シグナルに応じて、Bits は以下を提案できます。

- [ノイズの多いルールの調整](#tune-noisy-rules)（ルールが繰り返し良性のシグナルを生成する場合）。
- [緩和アクションの実行](#run-mitigation-actions)（シグナルが疑わしい、または悪意のある場合）。
- [チームが定義したカスタム緩和ワークフローの実行](#use-custom-mitigation-workflows)（判定とシグナルがそのトリガーに一致する場合）。

## ノイズの多いルールの調整 {#tune-noisy-rules}

検出ルールによる調査で繰り返し無害と判定される場合、Bits はそのルールに対する抑制を推奨します。各推奨事項には、一致したパターン、その根拠、およびその抑制を適用していれば対象となっていた過去のシグナル数が表示されます。

{{< img src="bits_ai/bits_security_analyst_example_tuning_suggestions_01.png" alt="調査の [Rule Tuning Recommendations](ルール調整の推奨事項) セクションには、変更内容と理由が記載された 2 つの推奨される抑制が表示され、それぞれに [Create Suppression](抑制を作成) ボタンがあります。" style="width:100%;" >}}

### ルール調整の推奨事項の適用 {#apply-a-rule-tuning-recommendation}

1. 調査内で、[**Suggested Next Steps**] に移動します。
1. 一致するパターンやカバーされるシグナルなど、推奨事項を確認します。
1. [**+ Create Suppression**] をクリックします。ウィンドウが開き、推奨事項に基づく抑制設定があらかじめ入力されています。
1. (オプション) 抑制を保存する前に編集します。
1. 抑制を保存します。

### ルール調整のしきい値の設定 {#set-the-rule-tuning-threshold}

ルール調整のしきい値は、Bits が抑制を提案する前に、その抑制がルールのシグナル全体のうちどれだけをフィルタリングする必要があるかを定めます。デフォルトでは、Bits は過去 30 日間にルールのシグナルの少なくとも 5% かつ 5 件以上のシグナルをフィルタリングした場合に、ルールの抑制を提案します。

1. Datadog で、[**Security**](セキュリティ) > [**Settings**](設定) > **Bits Security Analyst** > [**Analyst Configuration**][3] に移動します。
1. [**Rule Tuning Threshold**](ルール調整のしきい値) で、[**Minimum signals filtered**](フィルタリングするシグナルの最小割合) を選択します:
   [- **Default**](デフォルト): 5% 以上
   [- **Moderate**](中程度): 10% 以上
   [- **Significant**](顕著): 25% 以上
   [- **Major**](大幅): 50% 以上
   [- **Custom**](カスタム): 任意の割合を設定
1. [**Save**](保存) をクリックします。

## 緩和アクションの実行 {#run-mitigation-actions}

シグナルが疑わしい、または悪意のあるものである場合、Bits はエンドユーザーが調査パネル内で確認して実行できる緩和または修復アクションを提示します。

アクションを実行するには、そのアクションの実行先となる[サービスを接続][1]します。

### 緩和アクションの実行 {#run-a-mitigation-action}

1. 調査内で、[**Suggested Next Steps**] に移動します。
1. 推奨アクションと、対象となるユーザーや IP アドレスなどの事前入力された詳細を確認します。
1. 推奨アクションのボタンをクリックして実行します。
1. 調査には、アクションが実行されたこと、実行者、実行日時が記録されます。

## カスタム緩和ワークフローの使用 {#use-custom-mitigation-workflows}

緩和ワークフローを使用すると、独自の [Workflow Automation][2] ワークフローを Bits Security Analyst に取り込むことができます。調査の判定とシグナルがワークフローのトリガーと一致すると、Bits はそのワークフローを調査の [**Suggested Next Steps**] セクションに表示します。

緩和ワークフローを管理するには、[**Security**] > [**Settings**] > **Bits Security Analyst** > [**Mitigation Workflows**](緩和ワークフロー) に移動します。

### 緩和ワークフローの作成 {#create-a-mitigation-workflow}

1. [**Mitigation Workflows**] ページで、[**New Mitigation Workflow**](新しい緩和ワークフロー) をクリックします。
1. [**Mitigation workflow name**](緩和ワークフロー名) フィールドに名前を入力します。
1. [**Trigger**](トリガー) で、Bits がワークフローを提案するタイミングを選択します:
   [- **Verdict**](判定): ワークフローを適用する判定です。たとえば [**Suspicious or malicious**](不審または悪意のある) です。
   [- **Signals**](シグナル): [**All signals**](すべてのシグナル) を選択するか、[**Matching tags**](一致するタグ) を選択して、`source:cloudtrail` などの特定のタグを持つシグナルに対してのみワークフローを提案します。
1. [**Workflow**](ワークフロー) で、[**Clone existing workflow**](既存のワークフローを複製) をクリックします。[**Choose existing workflow**](既存のワークフローを選択) ウィンドウで、自分の Security ワークフローのいずれかを検索または選択します。推奨されるワークフローがリストの先頭に表示されます。[**Copy This Workflow**](このワークフローをコピー) をクリックします。

   Bits は、Bits Security Analyst トリガーにワークフローをコピーします。元のワークフローは変更されません。
1. [**Create Mitigation Workflow**](緩和ワークフローを作成) をクリックします。

コピーには元のワークフローのアクセス権が付与され、編集者としてあなたが追加されます。実行できるユーザーを管理するには、[Workflow Automation][2] でワークフローを開きます。

### 緩和ワークフローの実行 {#run-a-mitigation-workflow}

1. 判定とシグナルがトリガーに一致する調査を開き、[**Suggested Next Steps**] に移動します。
1. 推奨されるワークフローを確認し、[**Run**](実行) をクリックします。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_security_analyst/configure#connect-services-for-mitigation-actions
[2]: /ja/actions/workflows
[3]: https://app.datadoghq.com/security/configuration/bits-ai-security-analyst/analyst-configuration