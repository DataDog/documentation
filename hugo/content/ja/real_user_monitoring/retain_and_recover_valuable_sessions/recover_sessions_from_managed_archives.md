---
aliases:
- /ja/real_user_monitoring/managed_archive/
description: 取り込まれたすべての RUM(リアルユーザーモニタリング) セッションを保存し、必要に応じて特定のセッションを復元して詳細な調査を行います。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: 保持されたデータの探索
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/
  tag: ドキュメント
  text: 価値のあるセッションの保持と復元
- link: /real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
  tag: ドキュメント
  text: 保持フィルターの設定
- link: https://www.datadoghq.com/blog/rum-managed-archive/
  tag: ブログ
  text: RUM Managed Archive によるユーザーセッションの保存と復元
site_support_id: rum_managed_archive
title: Managed Archive からのセッションの復元
---
## 概要 {#overview}

Datadog の [RUM without Limits][1] は、保持フィルターによってセッションデータの一部のみが保持されている場合でも、アプリケーションの健全性とパフォーマンスの正確かつ長期的な概要を提供します。しかし、予期せぬサポートチケットの解決、コンプライアンス監査の実施、または遡及的な調査を行う際には、どのようなセッションも役立つ可能性があります。

RUM Managed Archive は **セーフティネット**として機能し、チームは以下のことが可能になります。

- **すべてを保存**: すべてのセッションを 1 か月、3 か月、または 6 か月間自動的に保存します
- **オンデマンドで復元**: 特定のセッションを復元して詳細な調査を行います
- **詳細な調査**: 復元されたセッションを、通常保持されているセッションと同様に調査します

一般的なユースケースは以下の通りです。

- 保持フィルターによって保持されなかったセッションを復元し、カスタマーサポートチケットを解決する
- コンプライアンスや内部規定を満たすために、特定の期間のセッションを監査する
- 本番環境でのインシデントやリグレッションの発生後、遡及的にセッションを調査する
- データを失う懸念なく、より長期的な調査のためにセッションの保持期間を延長する

## 仕組み {#how-it-works}

Managed Archive を有効にすると、取り込まれたすべてのセッション (Synthetic Monitoring セッションを除く) が、設定された保存期間中、自動的に保存されます。これらのセッションには、[RUM Explorer][2] とは別の専用の {{< ui >}}Managed Archive{{< /ui >}} UI(ユーザーインターフェース) からアクセスできます。

<div class="alert alert-info">これらのセッションのセッションリプレイは、独自の <a href="/data_security/data_retention_periods/">データ保持期間</a> (デフォルトでは 30 日間、<a href="/session_replay/#extend-data-retention">保持期間の延長</a>により最大 15 か月間) に従います。</div>

{{< img src="real_user_monitoring/managed_archive/managed_archive_ui.png" alt="ライトインデックス化された属性を持つ保存済みセッションのテーブルを表示する Managed Archive UI" style="width:100%;" >}}

保持フィルターによって保持されたセッションや既に復元されたセッションを含む、すべての保存済みセッションが{{< ui >}}Managed Archive{{< /ui >}} UIに表示されます。復元するセッションを探して特定するために、以下のセッションタグと属性を利用できます: 

| 属性 | 説明 |
|---|---|
| `@account.id` | アカウント ID |
| `@application.id` | RUM アプリケーション ID |
| `@session.id` | 一意のセッション ID |
| `@timestamp` | セッションのタイムスタンプ |
| `@usr.anonymous_id` | 匿名ユーザー ID |
| `@usr.id` | ユーザー ID |
| `country` | セッションの国 |
| `service` | サービス名 |
| `version` | アプリケーションバージョン |

セッションが復元されると、{{< ui >}}Managed Archive{{< /ui >}} UI の該当する行に視覚的なマークが付き、そのセッションを RUM Explorer で閲覧できるようになります。

## 権限 {#permissions}

Managed Archive および復元へのアクセスは、ロールベースのアクセス制御 (RBAC) によって管理されます。

| 権限 | 機能 | デフォルトロール |
|---|---|---|
| RUM Managed Archive Read | Managed Archive の設定と保存済みセッションを表示できますが、設定の編集やセッションの復元はできません | Standard |
| RUM Managed Archive Config Write | アプリケーションのセッション保存のオンとオフを切り替えます | Admin |
| RUM Recovery Index | セッションを復元します | Admin |

## セットアップ {#setup}

<div class="alert alert-info">この機能を使用するには、組織で<a href="/real_user_monitoring/retain_and_recover_valuable_sessions/">RUM without Limits</a>を使用している必要があります。</div>

アプリケーションのセッション保存を有効にするには: 

1. Datadog で、{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}} > {{< ui >}}Manage Applications{{< /ui >}} に移動します。
2. アプリケーションを選択します。
3. {{< ui >}}Routing{{< /ui >}} > {{< ui >}}Managed Archive{{< /ui >}} に移動します。
4. {{< ui >}}Enable Managed Archive{{< /ui >}} をオンに切り替え、保存期間を選択します。

{{< img src="real_user_monitoring/managed_archive/managed_archive_setup.png" alt="セッションの保存トグルが表示されている Managed Archive 設定パネル" style="width:70%;" >}}

設定はアプリケーションレベルで行われるため、アプリケーションごとに異なる保存戦略を適用できます。

## セッションの復元 {#recover-sessions}

{{< ui >}}Managed Archive{{< /ui >}} UI で、復元するセッションの行にある {{< ui >}}Recover{{< /ui >}} をクリックします。

復元されたセッションは、すべてのイベントと属性を含め、30 日間利用可能です。復元されたセッションは、保持フィルターによって保持されたセッションと同じ調査機能を持っています。

セッションを復元した後、RUM Explorer で以下の条件を指定してクエリし、検索します。

- `@session.retention_reason:recovery`
- `@session.matching_retention_filter.name:recovery`
- `@session.matching_retention_filter.id:recovery`

元々保持フィルターによって保持されていた復元済みセッションには `@session.was_retained:true` があります。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/