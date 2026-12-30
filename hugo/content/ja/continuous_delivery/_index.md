---
cascade:
  algolia:
    rank: 70
    tags:
    - ci/cd
    - continuous delivery
    - deployment visibility
    - deployments
    - deployment executions
disable_sidebar: true
further_reading:
- link: continuous_delivery/deployments
  tag: ドキュメント
  text: Deployment Visibility の設定方法を確認する
- link: /continuous_delivery/explorer
  tag: ドキュメント
  text: デプロイメントのクエリと可視化の方法を確認する
- link: /continuous_delivery/features
  tag: ドキュメント
  text: CD Visibility の機能を確認する
- link: https://www.datadoghq.com/blog/best-practices-for-ci-cd-monitoring/
  tag: ブログ
  text: CI/CD 監視のベストプラクティス
- link: https://app.datadoghq.com/release-notes?category=Software%20Delivery
  tag: リリースノート
  text: Software Delivery の最新リリースをチェック(アプリログインが必要です)
title: Continuous Delivery Visibility
---
{{< callout btn_hidden="true" header="false" >}}
CD Visibility はプレビュー版です。アクセスは、すでに登録済みの組織に限定されています。
{{< /callout >}}

Datadog Continuous Delivery (CD) Visibility は、デプロイメントに関する可観測性を提供します。CD Visibility を使用すると、デプロイメントのメトリクスやデータを Datadog に取り込み、デプロイメントの健全性を伝えられるようになり、チームが常に高品質のコードを提供できるようにするための改善に注力できます。

CD Visibility を使用すると、すべてのデプロイメントイベントを追跡することで、CD 環境全体のデプロイメントを監視できます。デプロイされている変更内容と、それがサービスにどのような影響を与えているかを把握できます。

## シームレスなインテグレーションによる効率化 {#increase-efficiency-through-seamless-integrations}

Datadog は [CI プロバイダー][3]や[Argo CD][4] のような CD プロバイダーと連携し、デプロイメントの実行パフォーマンスや結果を追跡します。

{{< partial name="continuous_delivery/cd-getting-started.html" >}}

<br/>

時間の経過とともに集計されたデータを利用して、傾向を把握し、運用効率を高めるためのデプロイメント戦略を改善してください。

## 始める準備はできましたか{#ready-to-start}

CD プロバイダーでの CD Visibility のセットアップ手順、互換性要件に関する情報、データ収集の計測および構成手順については、[Deployment Visibility][1] を参照してください。デプロイメントに対するクエリの発行と可視化の方法については、[CD Visibility のデプロイメントを探索する][2]を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_delivery/deployments
[2]: /ja/continuous_delivery/explorer
[3]: /ja/continuous_delivery/deployments/ciproviders
[4]: /ja/continuous_delivery/deployments/argocd