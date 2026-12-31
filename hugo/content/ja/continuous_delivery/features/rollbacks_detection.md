---
description: CD Visibility がデプロイのロールバックをどのように検出するかを学びます。
further_reading:
- link: /continuous_delivery/deployments/
  tag: ドキュメント
  text: Deployment Visibility について学ぶ
- link: /continuous_delivery/explorer
  tag: ドキュメント
  text: デプロイのクエリと可視化の方法を学ぶ
title: ロールバック検出
---
{{< callout btn_hidden="true" header="false" >}}
CD Visibility はプレビュー版です。アクセスは、すでに登録されている組織に限定されています。
{{< /callout >}}

## 概要 {#overview}

特定のデプロイでロールバックがいつ発生しているかを把握すると、次のことに役立ちます。
- サービス全体でのデプロイの安定性とロールバックの頻度を把握します。
- ロールバックにつながるデプロイの問題のパターンを特定します。

ロールバックを検出するために、Datadog は現在のデプロイバージョンを、同じサービスおよび環境にデプロイされた以前のバージョンと比較します。ロールバックは、以下の両方が発生したときに識別されます。
- 現在のバージョンが直前のバージョンと異なること。これにより、同じバージョンを再デプロイしてもロールバックとはみなされなくなります。
- 現在のバージョンが以前にデプロイされたバージョンと一致すること。

[[Deployment Executions](デプロイ実行)][1] で、`@deployment.is_rollback` タグを使用してロールバックしたデプロイを検索できます。

{{< img src="continuous_delivery/features/rollbacks-deployment-executions.png" alt="[Deployment Executions] ページのロールバックインジケーター" style="width:100%;">}}

イベント詳細でより詳細な情報を確認することもできます。

{{< img src="continuous_delivery/features/rollbacks-detail.png" alt="ロールバックの詳細" style="width:100%;">}}

## 要件 {#requirements}

ロールバック検出は、以下のすべてを備えたデプロイで機能します。
- サービス (`@deployment.service`)
- 環境 (`@deployment.env`)
- バージョン識別子 (`@deployment.version`)

### CI (継続的インテグレーション) ベースのプロバイダー向けバージョン {#version-for-ci-based-providers}
CI ベースのプロバイダーの場合、Datadog は `datadog ci` コマンドに渡す `--revision` パラメーターを使用します。このパラメーターには、デプロイのバージョン識別子(コミット SHA (Secure Hash Algorithm)、イメージタグ、バージョン番号など)を含める必要があります。

### Argo CD のバージョン {#version-for-argo-cd}
Argo CD のデプロイの場合、Datadog は関連付けられたイメージのバージョンを使用してロールバックを検出します。Datadog はデプロイから「メイン」イメージを特定し、そこからバージョンタグを抽出します。

Argo CD デプロイのロールバック検出を有効にするには、[Argo CD モニタリングドキュメント][3]で説明されているように、[`datadog-ci deployment correlate-image` コマンド][2]を使用してイメージとコミットを関連付ける必要があります。イメージの関連付けには、Argo CD v3.1.0 以降が必要です。

イメージが適切に関連付けられると、Datadog はイメージメタデータに基づいてバージョンタグを設定し、それをロールバック検出に使用します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/deployments/executions
[2]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-deployment#correlate
[3]: /ja/continuous_delivery/deployments/argocd#correlate-deployments-with-ci-pipelines