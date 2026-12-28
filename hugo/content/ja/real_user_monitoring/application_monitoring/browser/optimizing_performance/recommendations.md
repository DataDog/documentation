---
aliases:
- /ja/real_user_monitoring/browser/optimizing_performance/recommendations/
description: RUM(リアルユーザーモニタリング) および APM(アプリケーションパフォーマンスモニタリング) データの分析に基づき、アプリケーションのフロントエンドのパフォーマンス、可用性、信頼性を向上させるための
  AI(人工知能) を活用した推奨事項を取得します。
further_reading:
- link: https://www.datadoghq.com/blog/rum-optimization/
  tag: ブログ
  text: 'データからアクションへ: Datadog RUM で Core Web Vitals などを最適化'
private: true
title: RUM Recommendations
---
{{< callout url="https://www.datadoghq.com/product-preview/rum-recommendations/" header="プレビューに参加">}}
  RUM Recommendations は Preview です。
{{< /callout >}}

## 概要 {#overview}

RUM Recommendations は、アプリケーションのフロントエンドの可用性、パフォーマンス、信頼性を向上させる機会を示します。アプリケーションの各ビューには独自の推奨事項セットがあり、[{{< ui >}}Optimization{{< /ui >}} ページ][2]から利用できます。

{{< img src="real_user_monitoring/browser/optimizing_performance/rum-recommendations-overview.mp4" alt="Bits AI による RUM の推奨事項を確認してセッションリプレイを見直し、ユーザーの不満を軽減します。" video="true">}}

推奨事項を利用すると、次のことができます: 
- **検出**: HTTP リクエストの遅延や初期ページ読み込み時間の長さなどの問題
- **優先順位の評価**: 問題の説明と影響を受けたイベント数およびユーザー数に基づく 
- **修正**: 提案されたコード変更を使って問題を修正

## 仕組み {#how-it-works}

Datadog は RUM および APM データを分析し、アプリケーションのフロントエンドの可用性、パフォーマンス、安定性を強化するための推奨事項を生成します。各推奨事項に対して重大度インジケーターが計算され、重点的に取り組むべき最も影響の大きい領域が強調表示されます。推奨事項の重大度は、影響を受けたイベント数とユーザー数によって決定されます。

推奨事項に対処した後、それを解決済みとしてマークできます。新しいバージョンのアプリケーションをデプロイした際に推奨事項が検出されなくなった場合、その推奨事項は自動的に解決済みになります。

## 推奨タイプ {#recommendation-types}

以下の表は、利用可能な RUM 推奨タイプをまとめたものです。Browser SDK がインストールされ、[RUM Without Limits][1] を使用しているアプリケーションのみがサポートされます。

| 推奨タイプ | 説明 |
|---------------------|-------------|
| ページ要素でのフラストレーションシグナル | ユーザーが、クリックしてもページ上で何も起こらない静的な要素をクリックしています。|
| バンドルサイズを削減して初期ページ読み込み時間を改善 | 大きな JavaScript バンドルが、ページの初期読み込みと描画に影響を与えています。 |


[1]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: https://app.datadoghq.com/rum/optimization