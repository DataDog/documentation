---
aliases:
- /ja/real_user_monitoring/guide/getting-started-rum-deployment-tracking/
description: DatadogでRUMを設定して、新しいリリースをキャプチャし、デプロイを追跡し、パフォーマンスを分析する方法を学びます。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM Explorer での RUM データの可視化
- link: /tracing/version_tracking
  tag: ドキュメント
  text: Datadog APM のバージョンタグを使用したデプロイの監視
- link: https://www.datadoghq.com/blog/datadog-rum-deployment-tracking
  tag: ブログ
  text: RUM のデプロイメントトラッキングを使用した、不具合のあるフロントエンドデプロイのトラブルシューティング
title: RUM デプロイメントトラッキングの開始方法
---
##  概要 {#overview}
チームが迅速に反復しコードをデプロイする中で、エラーの急増やページ読み込み時間の遅延を引き起こした正確な変更を見つけることは困難な場合があります。RUM デプロイメントトラッキングを使用すると、最近のデプロイやリリースがアプリケーションのパフォーマンスの問題を引き起こしているかどうかを判断し、問題の原因を特定できます。

##  セットアップ {#setup}
`version` タグを使用して、ソフトウェアデプロイメント戦略をサポートするデプロイとサービスの動作を監視できます。RUM デプロイメントトラッキングを開始するには、アプリケーションに RUM バージョンを追加する必要があります。

###  ブラウザ RUM {#browser-rum}
{{< tabs >}}
{{% tab "npm" %}}

```javascript
import { datadogRum } from '@datadog/browser-rum';

// Initialize Datadog Browser SDK
datadogRum.init({
  ...
  version: '1.0.0',
  ...
});
```

{{% /tab %}}
{{% tab "CDN async" %}}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
      ...
      version: '1.0.0',
      ...
    })
})
```

{{% /tab %}}
{{% tab "CDN sync" %}}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
      ...
      version: '1.0.0',
      ...
    })
```
{{% /tab %}}
{{< /tabs >}}

###  モバイル RUM {#mobile-rum}

####  Android RUM {#android-rum}

バージョンタグは、アプリケーションのマニフェストから自動的にキャプチャされます。

#### iOS RUM {#ios-rum}

バージョンタグは、アプリケーションの `info.plist` から自動的にキャプチャされます。

##  RUM でのデプロイメントパフォーマンスの分析 {#analyze-your-deployment-performance-in-rum}

{{< tabs >}}
{{% tab "ブラウザ RUM" %}}

###  [Application Overview](アプリケーション概要) ページでのバージョンタグの使用 {#using-version-tags-on-the-application-overview-page}

バージョンタグが設定されたアプリケーションには、[Application Overview] ページに {{< ui >}}Deployment Tracking{{< /ui >}} セクションが表示されます。{{< ui >}}Deployment Tracking{{< /ui >}} セクションには、選択した時間間隔中にアクティブだったアプリケーションとサービスのすべてのバージョンが表示されます。

これにより、問題に気づいた時点でリリース候補をすぐにロールバックし、ユーザー体験への悪影響を回避できます。これらの標準グラフはバージョンをまたいで集計されるため、アプリケーションの問題が深刻化する前に特定しやすくなります。

以下が表示されます。
- バージョン別 P75 読み込み時間
- バージョン別合計ユーザーセッション数
- バージョン別エラー率

これらのウィジェットの下にある表には、以下が表示されます。
- 指定期間中にアプリケーションとそのサービスにデプロイされたバージョン名。
- そのバージョンのユーザーセッション数
- ビューあたりの平均エラー数
- P75 読み込み時間
- Core Web Vitals の P75

これらのウィジェットは、ダッシュボードやモニターにエクスポートできます。

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-rum-app-overview-deployment-tracking.png" alt="RUM [Application Overview] でのブラウザデプロイメント追跡" style="width:100%;">}}


### デプロイメント比較 {#deployment-comparison}

{{< ui >}}List of Versions{{< /ui >}}* テーブルの任意のバージョン行をクリックすると、バージョン比較ページが開き、同じサービスの 2 つのバージョンを比較できます。デフォルトでは、選択したバージョンがそれ以前のすべてのバージョンと比較されます。選択を変更して、過去 30 日以内の任意の 2 つのバージョンを比較できます。

{{< ui >}}Application Overview{{< /ui >}} ページのグラフと同様に、{{< ui >}}User Sessions{{< /ui >}}、{{< ui >}}Core Web Vitals{{< /ui >}}、および {{< ui >}}Errors{{< /ui >}} のグラフには、デプロイメントのロールアウトの概要やエラー率の急増が表示されます。このページでは、グラフは比較対象として選択されたバージョンを強調表示し、その他のすべてのバージョンをグレーで表示して、追加のコンテキストを提供します。

リリースを監視する際、これはコードデプロイメントのパフォーマンスを既存のライブコードと比較して、新しいコードが適切に機能していること、およびバージョン間で新しいエラーが発生していないことを確認するのに役立ちます。

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-comparison.png" alt="ブラウザデプロイメント追跡の比較" style="width:75%;">}}

{{< ui >}}Issues{{< /ui >}} タブには、2 つのバージョン間で検出されたエラーの差異が一覧表示され、以下が強調表示されます。
- バージョン別のエラー数
- バージョン別のエラーが発生したビューの割合 (%)
- エラートラッキングのイシュー

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-comparison-error.png" alt="ブラウザデプロイメント追跡の比較エラー" style="width:75%;">}}

### RUM デプロイメント追跡パワーパックの確認 {#explore-the-rum-deployment-tracking-powerpacks}
ダッシュボードのパワーパックメニューで {{< ui >}}Deployment Version Tracking{{< /ui >}} パワーパックを検索すると、RUM サービスのデプロイメント追跡をダッシュボードに追加できます。その後、チームが新機能を安全にリリースできるよう、ダッシュボードを改善しながら必要なウィジェットを追加できます。

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/browser-deployment-tracking-powerpack.png" alt="ブラウザデプロイメント追跡パワーパック" style="width:75%;">}}

{{% /tab %}}
{{% tab "モバイル RUM" %}}

### [Application Overview] ページでのバージョンタグの使用 {#using-version-tags-on-the-application-overview-page-1}

バージョンタグが設定されたアプリケーションには、[Application Overview] ページに {{< ui >}}Deployment Tracking{{< /ui >}} セクションが表示されます。{{< ui >}}Deployment Tracking{{< /ui >}} セクションには、選択した時間間隔中にアクティブだったアプリケーションとサービスのすべてのバージョンが表示されます。

これにより、問題を発見したらすぐにリリース候補を迅速にロールバックでき、ユーザー体験の悪化を回避できます。これらの標準グラフはバージョンをまたいで集計されるため、アプリケーションの問題が深刻化する前に特定しやすくなります。

以下が表示されます。
- バージョン別の平均アプリ起動時間
- バージョン別合計ユーザーセッション数
- バージョン別エラー率

これらのウィジェットの下にある表には、以下が表示されます。
- 指定期間中にアプリケーションとそのサービスにデプロイされたバージョン名。
- そのバージョンのアプリ起動回数
- エラー率
- クラッシュ率
- P90 アプリ起動時間

これらのウィジェットは、ダッシュボードやモニターにエクスポートできます。

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-rum-app-overview-deployment-tracking.png" alt="RUM [Application Overview] でのモバイルデプロイメント追跡" style="width:100%;">}}

### デプロイメントの比較 {#deployment-comparison-1}

{{< ui >}}List of Versions{{< /ui >}} テーブルの任意のバージョン行をクリックすると、バージョン比較ページが開き、同じサービスの 2 つのバージョンを比較できます。デフォルトでは、選択したバージョンがそれ以前のすべてのバージョンと比較されます。選択を変更して、過去 30 日以内の任意の 2 つのバージョンを比較できます。

{{< ui >}}Application Overview{{< /ui >}} ページのグラフと同様に、{{< ui >}}User Sessions{{< /ui >}}、{{< ui >}}Mobile Vitals{{< /ui >}}、および {{< ui >}}Errors{{< /ui >}} のグラフには、デプロイメントのロールアウトの概要やエラー率の急増が表示されます。このページでは、グラフは比較対象として選択されたバージョンを強調表示し、その他のすべてのバージョンをグレーで表示して、追加のコンテキストを提供します。

リリースを監視する際、これを使用することで、コードデプロイメントのパフォーマンスを既存のライブコードと比較し、新しいコードが適切に機能していること、およびバージョン間で新しいエラーが発生していないことを簡単に確認できます。

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-comparison.png" alt="モバイルデプロイメント追跡の比較" style="width:75%;">}}

{{< ui >}}Issues{{< /ui >}} タブには、2 つのバージョン間で検出されたエラーの差異が一覧表示され、以下が強調表示されます。
- バージョン別のエラー数
- バージョン別のエラーが発生したビューの割合 (%)
- エラートラッキングのイシュー

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-comparison-error.png" alt="モバイルデプロイメント追跡の比較エラー" style="width:75%;">}}

### RUM デプロイメント追跡パワーパックの確認 {#explore-the-rum-deployment-tracking-powerpacks-1}
ダッシュボードのパワーパックメニューで {{< ui >}}Deployment Version Tracking{{< /ui >}} パワーパックを検索すると、RUM サービスのデプロイメント追跡をダッシュボードに追加できます。その後、チームが新機能を安全にリリースできるよう、必要に応じて他のウィジェットをダッシュボードに追加できます。

{{< img src="real_user_monitoring/guide/setup-rum-deployment-tracking/mobile-deployment-tracking-powerpack.png" alt="ブラウザデプロイメント追跡パワーパック" style="width:75%;">}}


{{% /tab %}}
{{< /tabs >}}

## 参考資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}