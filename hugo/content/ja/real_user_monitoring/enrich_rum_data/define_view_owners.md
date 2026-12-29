---
aliases:
- /ja/real_user_monitoring/ownership_of_views/
description: Real User Monitoring でビュー単位の所有権を使用し、イベントデータをチームが所有するビューのものに絞り込む方法を説明するガイドです。
further_reading:
- link: /monitors/create/types/real_user_monitoring/
  tag: ドキュメント
  text: RUM について学ぶ
- link: https://www.datadoghq.com/blog/simplify-micro-frontend-observability-with-datadog-rum/
  tag: ブログ
  text: Datadog RUM でマイクロフロントエンドのオブザーバビリティを簡素化する
title: ビューのオーナーを定義する
---
## 概要 {#overview}

ビューの所有権により、チームが所有するアプリケーション部分の RUM メトリクスとイベントのみを表示できます。ビューの所有権を設定すると、それらのビューに関連付けられたすべての RUM イベントとメトリクスに、チーム名が **タグ付け**されます。[チームフィルター][2] を使用して、表示範囲を選択したチームに絞り込みます。これは [{{< ui >}}Summary{{< /ui >}}]、[{{< ui >}}Optimization{{< /ui >}}]、および [{{< ui >}}Session Explorer{{< /ui >}}] ページに表示されます。

{{< img src="/real_user_monitoring/ownership_of_views/ownership-sessions-explorer-1.png" alt="[Sessions Explorer](セッションエクスプローラー) のビュー。[Team Ownership](チームの所有権) で割り当てられたチームに基づいてユーザーセッションをフィルタリングできるため、チームに関連するリプレイを簡単に見つけることができます。" >}}

チームを選択すると、メトリクスとイベントデータが、それらのチームが所有するビューのものに絞り込まれます。複数のチームに所属している場合は、それらを自由に組み合わせて選択できます。チームによるフィルタリングを停止するには、選択を解除します。ビューを所有するチームは、すべてのイベントサイドパネルの右上隅にも一覧表示されます。

## 所有権ルール {#ownership-rules}

ビューの所有権を設定するためのルールには、次の 2 種類があります。

1. **完全一致ルール**。ビュー名と 1 対 1 で対応します。
2. **プレフィックスルール**。名前にそのプレフィックスを含むすべてのビューが対象です。

{{< img src="/real_user_monitoring/ownership_of_views/ownership-rule-type.png" alt="ビューの所有権を定義するための 2 種類のルールを表示するサイドパネル。" >}}

すべてのルールには、少なくとも 1 つの **チーム**と 1 つの **スコープ**が定義されている必要があります。2 種類のスコープがサポートされています。
- すべてのサービスにわたる **現在の RUM アプリケーション**用
- すべてのアプリケーションにわたる**特定のサービス**用

## 設定 {#setup}

<div class="alert alert-info">この機能を使用するには、組織でチームが有効化および設定されている必要があります。</div>

アプリケーションのビューのチーム所有権を設定するには、次の手順に従います。

1. Datadog で、[{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Manage Applications{{< /ui >}}][1] ページに移動し、アプリケーションを選択します。
2. 左側のナビゲーションメニューで、[{{< ui >}}Ownership{{< /ui >}}] を選択します。
3. 各ビューに対して [{{< ui >}}Missing Ownership{{< /ui >}}] をクリックし、そのビューのルールを作成します。
4. [{{< ui >}}All Rules{{< /ui >}}] タブをクリックして、作成済みのすべてのルールとそれに関連付けられたビューを確認します。

ビューをチームに関連付けると、Datadog は新しいイベントデータをそのチームに自動的に割り当てます。

<div class="alert alert-danger">チームとビューのマッピングを変更しても、過去のメトリクスやイベントに新しいチームが遡及的にタグ付けされることはありません。</div>

{{< img src="/real_user_monitoring/ownership_of_views/ownership-application-management-2.png" alt="アプリケーションの各ページを特定のチームに割り当てることができる、[Team Ownership] ページのビュー。" >}}

<div class="alert alert-info"><a href="https://docs.datadoghq.com/api/latest/rum-teams-ownership/">Datadog API</a> を使用してビューの所有権を設定することもできます。</div>

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/list
[2]: /ja/account_management/teams/#team-filter