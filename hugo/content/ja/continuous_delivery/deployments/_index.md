---
cascade:
  algolia:
    rank: 70
    tags:
    - cd pipeline
    - cd pipelines
further_reading:
- link: /continuous_delivery/explorer
  tag: ドキュメント
  text: デプロイメントのクエリと可視化の方法を学ぶ
- link: /continuous_delivery/features
  tag: ドキュメント
  text: CD Visibility の機能について学ぶ
title: Datadog における CD Visibility
---
{{< callout btn_hidden="true" header="false" >}}
CD Visibility はプレビュー版です。アクセスは、すでに登録されている組織に限定されています。
{{< /callout >}}

## 概要 {#overview}

CD Visibility は、デプロイメントの重要なメトリクスと結果を表示することで、デプロイメントを中心に CD の健全性を把握できるビューを提供します。

## セットアップ {#setup}

{{< whatsnext desc="Datadog で CD Visibility をセットアップするには、デプロイメントプロバイダーを選択してください。" >}}
    {{< nextlink href="continuous_delivery/deployments/argocd" >}}Argo CD{{< /nextlink >}}
    {{< nextlink href="continuous_delivery/deployments/ciproviders" >}}CI プロバイダー (GitLab、Jenkins、CircleCI など){{< /nextlink >}}
{{< /whatsnext >}}

<div class="alert alert-info">サポートされていないプロバイダーを使用している場合は、<a href="https://docs.google.com/forms/d/e/1FAIpQLSeHpvshBu20v6qqMrAjMpUJrwYpRlaGai1mkAPsPU78hWZOKA/viewform?usp=sf_link">こちらのフォームに記入してサポートをリクエストしてください</a>。</div>

## デプロイメントデータの使用 {#use-deployment-data}

[ダッシュボード][1]または[ノートブック][2]を作成する際、検索クエリでデプロイメントデータを使用すると、可視化ウィジェットのオプションが更新されます。詳細については、[Dashboards][3]および[Notebooks のドキュメント][4]を参照してください。

## デプロイメントデータの共有 {#share-deployment-data}

{{< ui >}}Export{{< /ui >}} ボタンをクリックすることで、検索クエリを[保存ビュー][5]へエクスポートできます。

{{< img src="continuous_delivery/explorer/deployment_executions_export.png" alt="CD Visibility エクスプローラーに表示されるデプロイメント実行結果" width="100%" >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/dashboard/lists
[2]: https://app.datadoghq.com/notebook/list
[3]: /ja/dashboards
[4]: /ja/notebooks
[5]: /ja/continuous_delivery/explorer/saved_views