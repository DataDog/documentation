---
aliases:
- /ja/real_user_monitoring/guide/sampling-browser-and-browser-premium/
description: Browser RUM および Browser RUM & Session Replay のサンプリング設定をカスタマイズする方法を学びます。
further_reading:
- link: /real_user_monitoring/application_monitoring/browser/
  tag: ドキュメント
  text: RUM Browser Monitoring について学ぶ
title: Browser RUM および Browser RUM & Session Replay のサンプリング設定を構成する
---
## 概要 {#overview}

[Browser RUM アプリケーション][1]をインスツルメントする際は、収集するユーザーセッション全体に対するサンプルレートと、収集したユーザーセッションのうち [Browser RUM & Session Replay][2] の機能を含むセッションの割合を設定します。

このガイドでは、Datadog で収集するユーザーセッション全体のうち、収集する Browser RUM & Session Replay セッションの数をカスタマイズする方法を例で説明します。

## セットアップ {#setup}

`sessionReplaySampleRate` パラメータは、`sessionSampleRate` の割合です。

この機能には、Datadog Browser SDK v3.0.0 以降が必要です。

<div class="alert alert-info">
Datadog Browser SDK v4.20.0 では、 <code>sessionReplaySampleRate</code> 初期化パラメータが導入され、従来の <code>premiumSampleRate</code> および <code>replaySampleRate</code> 初期化パラメータは非推奨となりました。
</div>
<div class="alert alert-info">
Datadog Browser SDK v5.0.0 では、2 つの主要な動作変更が導入されています。

<ul>
<li>リプレイが記録されたセッションのみが、Browser RUM & Session Replay としてカウントされます</li>
<li> <code>sessionReplaySampleRate</code> 初期化パラメータのデフォルト値は <code>0</code>です。以前のバージョンの SDK では <code>100</code>.</li>
</ul>
</div>
セッションが作成されると、RUM はそれを以下のいずれかとして追跡します。

- [**Browser RUM**][2]: セッション、ビュー、アクション、リソース、ロングタスク、エラーが収集されます。
- [**Browser RUM & Session Replay**][2]: リプレイ録画を含む Browser RUM のすべてのデータが収集されます。

セッションの追跡方法を制御するために、2 つの初期化パラメータが用意されています。

- `sessionSampleRate` は、全セッションのうち追跡されるセッションの割合を制御します。デフォルト値は `100%` であるため、すべてのセッションが追跡されます。
- `sessionReplaySampleRate`は、全体のサンプルレートを適用した **後** に適用され、Browser RUM & Session Replay として追跡されるセッションの割合を制御します。Datadog Browser SDK v5.0.0 以降、デフォルト値は `0` であるため、デフォルトでは Browser RUM & Session Replay として追跡されるセッションはありません。

セッションの 100% を Browser RUM として追跡するには: 

{{% collapse-content title="最新バージョン" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.30.0 より前" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    sessionReplaySampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.20.0 より前" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    premiumSampleRate: 0
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.10.2 より前" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    replaySampleRate: 0
});
```

{{% /collapse-content %}}

セッションの 100% を Browser RUM & Session Replay として追跡するには: 

{{% collapse-content title="最新バージョン" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.30.0 より前" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    sessionReplaySampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.20.0 より前" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    premiumSampleRate: 100
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.10.2 より前" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 100,
    replaySampleRate: 100
});
```

{{% /collapse-content %}}

スライダーを使用して、アプリケーションで収集する全ユーザーセッションの割合に対し、Browser RUM & Session Replay として収集するセッションの割合を設定します。

{{< img src="real_user_monitoring/browser/example-initialization-snippet.mp4" alt="カスタム割合を設定したブラウザアプリケーションの初期化スニペット例" video="true" width="100%" >}}

`sessionSampleRate` を 60、`sessionReplaySampleRate` を 50 に設定した場合、セッションの 40% は破棄され、30% は Browser RUM として収集され、30% は Browser RUM & Session Replay として収集されます。

{{% collapse-content title="最新バージョン" level="h3" expanded=true %}}

```
datadogRum.init({
    ....
    sessionSampleRate: 60,
    sessionReplaySampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.30.0 より前" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    sessionReplaySampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.20.0 より前" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    premiumSampleRate: 50
});
```

{{% /collapse-content %}}

{{% collapse-content title="v4.10.2 より前" level="h3" expanded=false %}}

```
datadogRum.init({
    ....
    sampleRate: 60,
    replaySampleRate: 50
});
```

{{% /collapse-content %}}

v5.0.0 以降で、カスタム状態に達したセッションの 100% を Browser RUM & Session Replay として追跡するには: 

```
datadogRum.init({
    ....
    sessionSampleRate: 100,
    sessionReplaySampleRate: 100,
    startSessionReplayRecordingManually: true,
});

// when the custom state is reached
datadogRum.startSessionReplayRecording()
```

`startSessionReplayRecordingManually: true` を使用すると、`startSessionReplayRecording()` を呼び出さないセッションは Browser RUM として扱われます。

属性のタグ付けと調査の詳細については、[Browser Monitoring][3]を参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/application_monitoring/browser#setup
[2]: https://www.datadoghq.com/pricing/?product=real-user-monitoring--session-replay#real-user-monitoring--session-replay
[3]: /ja/real_user_monitoring/application_monitoring/browser#tagging