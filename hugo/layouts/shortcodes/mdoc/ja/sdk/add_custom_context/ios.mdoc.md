iOS RUM は、ユーザーアクティビティ、画面、エラー、ネットワークリクエストなどの属性を自動的に追跡します。RUM イベントとデフォルト属性については、[RUM データ収集ドキュメント][1]を参照します。カスタム属性を追加することで、ユーザーセッション情報をさらに充実させ、収集される属性をより細かく制御できます。

カスタム属性を使用すると、観測されたユーザー行動に関する情報 (カート内の商品の金額、加盟店ランク、広告キャンペーンなど) を、コードレベルの情報 (バックエンドサービス、セッションタイムライン、エラーログ、ネットワークの健全性など) と組み合わせてフィルタリングやグループ化ができます。

{% alert level="info" %}
カスタム属性は、ID、フラグ、短いラベルなど、特定の目的に絞った少量の情報に使用することを目的としています。完全な HTTP レスポンスペイロードなどの大きなオブジェクトを付与することは避けてください。これにより、イベントサイズが大幅に増加し、パフォーマンスに影響を与える可能性があります。
{% /alert %}

**注**: キー名にスペースや特殊文字を使用すると、カスタム属性でファセットを作成できなくなります。たとえば、`forKey: "Store ID"`の代わりに`forKey: "store_id"`を使用してください。

## グローバル属性の追加 {% #add-global-attributes %}

グローバル属性は、設定後に収集されるすべての RUM イベントに付与されます。

* 属性を追加するには、`RUMMonitor.shared().addAttribute(forKey: "<KEY>", value: "<VALUE>")`を使用します。
* 値を更新するには、`RUMMonitor.shared().addAttribute(forKey: "<KEY>", value: "<UPDATED_VALUE>")`を使用します。
* キーを削除するには、`RUMMonitor.shared().removeAttribute(forKey: "<KEY_TO_REMOVE>")`を使用します。

一括操作 (複数の属性を一度に変更する) のパフォーマンスを向上させるには、`.addAttributes(_:)`および`.removeAttributes(forKeys:)`を使用します。

## ビュー属性の追加 {% #add-view-attributes %}

ビュー属性はアクティブなビューに付与され、リソース、ユーザーアクション、エラー、長時間タスクなど、そのすべての子イベントに自動的に伝播されます。

* 属性を追加または更新するには、`RUMMonitor.shared().addViewAttribute(forKey: "<KEY>", value: "<VALUE>")`を使用します。
* キーを削除するには、`RUMMonitor.shared().removeViewAttribute(forKey: "<KEY_TO_REMOVE>")`を使用します。

一括操作には、`.addViewAttributes(_:)`および`.removeViewAttributes(forKeys:)`を使用します。

## 個々のイベントへの属性の追加 {% #add-attributes-to-individual-events %}

単一のイベントに属性を付与するには、そのイベントを追跡する際に属性を渡します。詳細については、[ナビゲーションの追跡][2]、[ユーザーインタラクションの追跡][3]、[エラーの追跡][4]、および [ネットワークリクエストの追跡][5]を参照します。

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=ios
[2]: /ja/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios
[3]: /ja/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios
[4]: /ja/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios
[5]: /ja/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=ios
