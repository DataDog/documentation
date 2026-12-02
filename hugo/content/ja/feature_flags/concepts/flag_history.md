---
aliases:
- /ja/feature_flags/history
description: 機能フラグの履歴の追跡と管理
further_reading:
- link: /getting_started/feature_flags/
  tag: ドキュメント
  text: Feature Flags の概要
- link: /feature_flags/
  tag: ドキュメント
  text: Feature Flags について学びます
- link: /change_tracking/change_types/feature_flags/
  tag: ドキュメント
  text: Feature Flag の変更を追跡する
title: Feature Flag の履歴
---
## 概要 {#overview}

Flag History を使用すると、Datadog の機能フラグの変更を追跡し、時間の経過に伴う監査証跡を維持できます。誰が何を変更したかを知ることは、ガバナンスやアプリケーションの予期しない動作のトラブルシューティングに役立ちます。個々のフラグの履歴を表示したり、組織全体のすべてのフラグ変更のグローバルビューにアクセスしたりできます。

## 個々のフラグの履歴 {#individual-flag-history}

個々の機能フラグを表示すると、[{{< ui >}}Version history{{< /ui >}}] サイドバーセクションにそのフラグに加えられたすべての変更が表示されます。

- 環境タブを選択して、特定の環境での変更を表示します。
- [{{< ui >}}View diff{{< /ui >}}] を選択して、特定の変更の差分ビューを表示します。

{{< img src="/feature_flags/flag_history-2.png" alt="単一の機能フラグの履歴パネル" style="width:100%;" >}}

## グローバルフラグ履歴 {#global-flag-history}

[{{< ui >}}Feature Flags{{< /ui >}}] > [{{< ui >}}Global Flag History{{< /ui >}}][1] に移動すると、組織全体のすべてのフラグ変更を単一のビューで表示できます。

- [{{< ui >}}Environment{{< /ui >}}] フィルターを使用して、特定の環境またはすべての環境での変更を表示します。
- [{{< ui >}}Feature Flag{{< /ui >}}] フィルターを使用して、特定のフラグの変更を表示します。
- 日付範囲フィルターを使用して、結果を特定の期間に絞り込みます。
- [{{< ui >}}See Changes{{< /ui >}}] を選択して、特定の変更の差分ビューを表示します。

{{< img src="/feature_flags/flag_history_global-2.png" alt="グローバルフラグ履歴ビュー" style="width:100%;" >}}

## サービスパフォーマンスと並べてフラグの変更を表示 {#view-flag-changes-alongside-service-performance}

環境内でフラグのターゲティング、ロールアウト、またはステータスが変更されると、Datadog は [Change Tracking][2] にイベントを送信します。これらのイベントは、影響を受けるサービスの Change Tracking タイムラインに表示されます。それらを使用して、フラグの変更がエラーやレイテンシの急増と一致しているかどうかを確認します。[Feature Flag の変更を追跡する][3] を参照してください。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/global-history
[2]: /ja/change_tracking/
[3]: /ja/change_tracking/change_types/feature_flags/