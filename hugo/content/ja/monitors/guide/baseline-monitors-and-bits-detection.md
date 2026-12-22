---
description: Baseline Monitors と Bits Detection の違いと、両者を併用する方法を確認します。
further_reading:
- link: /monitors/baseline_monitors/
  tag: ドキュメント
  text: Baseline Monitors
- link: /bits_ai/bits_detection/
  tag: ドキュメント
  text: Bits Detection
title: Baseline Monitors と Bits Detection の比較
---
## 概要 {#overview}

[Baseline Monitors][1] と [Bits Detection][2] は、どちらも自動的にモニターを作成します:

- **Baseline Monitors**: Datadog は、対象となるすべての APM サービスに同じ決定論的ルールを適用するため、すべてのサービスで一貫した最小限のカバレッジが確保されます。
- **Bits Detection**: Bits は AI による推論を使用して、何を監視するかを決定します。重要なエンドポイントを特定し、本番環境の動作に基づいて検出ロジックを設定し、サービスの変更に合わせてそのカバレッジを最新の状態に保ちます。また、ホストやサーバーレス関数など、APM 以外のリソースも監視します。

両方の機能を同時に使用できます。両方を使用すると、対象となるすべてのサービスにベースラインのカバレッジが適用され、Bits Detection は重要と判断したエンドポイントにカバレッジを追加します。

## 機能の比較 {#feature-comparison}

| | Baseline Monitors | Bits Detection |
|---|---|---|
| リソースタイプ | APM サービス | APM サービス、ホスト、サーバーレス関数 |
| 監視対象 | 対象となるすべてのサービスのすべてのエントリーポイント | Bits がユーザーやビジネスにとって重要と判断したエンドポイント |
| エンドポイントごとのモニター | エラー率、レイテンシー、低トラフィック | エラー率、レイテンシー、低トラフィックに加え、サービスレベルの異常検知モニターと Watchdog モニター |
| 有効化する方法 | [Monitor Settings][3](モニター設定) | Autonomous Ops のスコープ |
| 通知 | デフォルトではドラフトとして作成されます。モニターは、公開後に通知を送信します。| 公開済みのモニターとして作成されます。アラートによって Bits の調査を自動的に開始できます。|
| 編集内容 | Datadog は変更内容を保持します。| Datadog は変更内容を独自の構成に置き換えます。|
| 削除されたモニター | これらを削除することはできません。Datadog にモニターを削除させるには、スコープを縮小します。| エンドポイントが引き続き重要と判断される場合、次回の更新時に再作成されます。|
| コスト | 追加費用なしで含まれています。| Consumes [AI Credits][4].|

**注**: 各機能が独自のモニターを作成します。両方の機能が対象とするエンドポイントには、2セットのモニターが作成される場合があります。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/monitors/baseline_monitors/
[2]: /ja/bits_ai/bits_detection/
[3]: /ja/monitors/baseline_monitors/#enable-baseline-monitors
[4]: /ja/account_management/billing/ai_credits/