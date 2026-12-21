---
description: ステータスページにコンポーネントを追加して、ユーザーが利用するサービスや機能の可用性を表示します。
further_reading:
- link: /incident_response/status_pages/
  tag: ドキュメント
  text: Datadog Status Pages
title: コンポーネント
---
{{< img src="/incident_response/status_pages/status_page_components.png" alt="ライブプレビューパネル付きのステータスページコンポーネント設定" style="width:100%;" >}}

コンポーネントは、ステータスページの構成要素です。それぞれが、ユーザーが関心を持つサービスや機能を表します。コンポーネントの例: 
- API(アプリケーションプログラミングインターフェース) ゲートウェイ
- Web ダッシュボード
- データベースクラスター
- 米国リージョンのサービス

コンポーネントは、初期設定時またはステータスページの設定から追加できます: 

1. ステータスページから、[**Settings**](設定) をクリックし、[**Components**](コンポーネント) タブを選択します。
1. 個別のコンポーネントを作成するか、関連するコンポーネントのグループを作成します。これらのコンポーネントに[通知][1]を関連付けて、ステータスページへの影響を反映させることができます。
1. 視覚化タイプを選択します: 
   1. [Bars and Uptime Percentage](バーと稼働率)
   1. [Bars Only](バーのみ)
   1. [Component Name Only](コンポーネント名のみ)

## コンポーネント階層 {#component-hierarchy}

複数の通知が同じコンポーネントに影響する場合、最も影響の大きい通知が優先されます: 
[Major Outage](大規模停止) > [Partial Outage](部分的停止) > [Degraded Performance](パフォーマンス低下) > [Maintenance](メンテナンス) > [Operational](稼働中)

## コンポーネントのステータスと稼働時間 {#component-status-and-uptime}

各コンポーネントのステータスは、稼働時間バーと稼働率にそれぞれ異なる影響を与えます: 

| ステータス | 稼働時間バー | 稼働率 |
|--------|-------------|-------------------|
| [Major Outage] | 表示 | ダウンタイムとしてカウント |
| [Partial Outage] | 表示 | ダウンタイムとしてカウント |
| [Degraded Performance] | 表示 | 影響なし |
| [Maintenance] | 表示 | 影響なし |
| [Operational] | 正常として表示 | 影響なし |

**注**: [Partial Outage] と [Major Outage] は同等に重み付けされます。いずれかのステータスにおける全期間は、稼働率の計算においてダウンタイムとしてカウントされます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/incident_response/status_pages/notices/