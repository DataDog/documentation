---
description: 段階的なロールアウトステップ間で、共通の待機時間または異なる待機時間を設定します。
further_reading:
- link: /feature_flags/use_cases/progressive_rollouts
  tag: ドキュメント
  text: 段階的ロールアウトとカナリアリリース
- link: /feature_flags/concepts/scheduled_rollouts
  tag: ドキュメント
  text: スケジュールされたロールアウト
- link: /feature_flags/concepts/traffic_splitting
  tag: ドキュメント
  text: トラフィックの分割とランダム化
title: ロールアウトステップの期間
---
## 概要 {#overview}

ロールアウトステップの期間は、段階的ロールアウトが次のステップに進むまで、各露出率に留まる時間を制御します。

すべてのステップに同じ期間を適用することも、ステップごとに異なる期間を設定することもできます。例えば、ロールアウトの露出率を 5% で 30 分間、次に 25% で 4 時間維持してから、100% に引き上げます。

## ロールアウトステップの設定 {#configure-rollout-steps}

1. 機能フラグを開き、設定する環境を選択します。
2. [**Add Targeting Rule**](ターゲティングルールを追加) でターゲティングルールを作成するか、既存のルールを開きます。
3. [**Add Rollout Steps**](ロールアウトステップを追加) をクリックして、ロールアウト構成を選択します。既存の段階的ロールアウトでは、[**Edit rollout steps**](ロールアウトステップを編集) をクリックします。
4. 必要に応じて、露出率を調整し、ステップを追加または削除します。
5. 以下のいずれかのオプションを使用して、待機時間を設定します。

### すべてのステップで同じ待機時間を使用 {#use-the-same-duration-for-all-steps}

1. 最初のステップの下にある [**Use this duration for all steps**](すべてのステップでこの期間を使用する) を選択します。
2. 正の待機時間を入力し、[**minutes**](分)、[**hours**](時間)、または [**days**](日) を選択します。
3. [**Save**](保存) をクリックします。

{{< img src="feature_flags/concepts/rollout-step-durations-uniform.png" alt="共通の待機時間を使用するチェックボックスがオンになっており、ステップ間の待機時間が 1 日、合計期間が 2 日に設定されたロールアウトエディター。" style="width:100%;" >}}

最初のステップの期間は、後続のステップがあるすべてのステップに適用されます。その期間を変更すると、それらの待機時間がすべて更新されます。

新しい段階的ロールアウトの場合、デフォルトの待機時間は 1 日です。

**注**: 異なる待機時間が設定されているロールアウトで [**Use this duration for all steps**] を選択すると、他の待機時間が最初のステップの期間で置き換えられます。

### ステップ間の待機時間の個別設定 {#set-custom-durations-between-steps}

1. [**Use this duration for all steps**] をオフにします。
2. 最終ステップを除く各ステップの下で、0より大きい待機時間を入力し、単位を選択します。
3. [**Total duration**](合計期間) を確認し、[**Save**] をクリックします。

{{< img src="feature_flags/concepts/rollout-step-durations-custom.png" alt="30 分と 4 時間の個別の待機時間、および 4 時間 30 分の合計期間が設定されたロールアウトエディター。" style="width:100%;" >}}

各待機時間には、異なる値と単位を使用できます。1つの待機時間を編集しても、他の待機時間は変更されません。

## 例: 露出率を段階的に引き上げる {#example-gradually-increase-exposure}

以下の設定で 3 段階のロールアウトを構成します。

- **ステップ 1: 露出率 5%**: 次のステップに進む前に 30 分待機します。
- **ステップ 2: 露出率 25%**: 次のステップに進む前に 4 時間待機します。
- **ステップ 3: 露出率 100%**: ロールアウトが最終的な露出率に達します。

開始後、ロールアウトは露出率 5% を 30 分間維持し、次に 25% に引き上げて 4 時間維持した後、100% に達します。設定された合計期間は **4 時間 30 分**です。

## ロールアウトスケジュールの確認 {#review-the-rollout-schedule}

ロールアウトグラフには、連続するステップ間の設定された待機時間が表示されます。[**Total duration**] には、それらの待機時間が加算され、最終ステップに到達するために必要な時間が表示されます。

将来の開始日時をスケジュールした場合、その開始までの時間は、ロールアウトの合計期間とは別になります。

設定を保存しても、手動で開始するロールアウトは開始されません。ロールアウトの開始、一時停止、停止の手順については、[Progressive Rollouts and Canaries][1] を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/feature_flags/use_cases/progressive_rollouts/#start-and-control-the-rollout