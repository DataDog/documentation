---
description: Cloudcraft の Infrastructure オーバーレイを使用して、アーキテクチャ図やトラブルシューティングのために、プロバイダー固有の階層でグループ化されたリソースを表示します。
further_reading:
- link: /datadog_cloudcraft/overlays/observability/
  tag: ドキュメント
  text: Agent オーバーレイ
- link: /datadog_cloudcraft/overlays/security/
  tag: ドキュメント
  text: Security オーバーレイ
- link: /datadog_cloudcraft/overlays/ccm/
  tag: ドキュメント
  text: Cloud Cost Management オーバーレイ
title: Infrastructure
---
## 概要 {#overview}

Infrastructure オーバーレイは、リソースをプロバイダー固有の階層にグループ化することで、クラウド環境の全体像を提供します。これは、Cloudcraft の図を開いたときのデフォルトのビューです。

{{< img src="datadog_cloudcraft/infra_overlay_6.png" alt="Cloudcraft の Infrastructure オーバーレイ。" style="width:100%;" >}}

## ユースケース {#use-cases}

Infrastructure オーバーレイは、以下のような場合に最適です。

- ドキュメントやプレゼンテーション用のアーキテクチャ図の生成
- 接続性やリソース関係のトラブルシューティング
- アーキテクチャの概要レビューの実施
- チームメンバーへのクラウド環境のオンボーディング

## リソースのグループ化 {#resource-grouping}

リソースは、プロバイダー固有の階層によってグループ化されます。グループ化をカスタマイズするには、図の下部にある [**Full Map Controls**](フルマップコントロール) 内の [**Group by**](グループ化) コントロールを使用します。

## リソースの操作 {#interact-with-resources}

リソースをクリックしてミニパネルを開き、[**View Full Details**](詳細をすべて表示) をクリックして、以下の詳細を含むサイドパネルを開きます。

- リソースのタイプと名前
- 関連付けられたタグ
- 関連する Datadog ビューへのリンク

## 除外されたコンポーネント {#excluded-components}

視覚的な煩雑さを軽減し、アーキテクチャの最も重要な部分を強調するために、Infrastructure オーバーレイではデフォルトで特定のコンポーネントが除外されています。

**AWS**
- EBS ボリューム
- NAT ゲートウェイ
- Transit ゲートウェイ

**GCP**
- Compute Disk
- GKE Cronjob
- GKE Daemonset
- GKE Deployment
- GKE Job
- GKE Pod
- GKE Statefulset

これらのコンポーネントもインフラストラクチャの一部ですが、図で主要なリソースに焦点を当てられるよう、非表示になっています。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}