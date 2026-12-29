---
description: Cloudcraft の [Security overlay](セキュリティオーバーレイ) を使用して、アーキテクチャ内のセキュリティ上のリスク、設定ミス、脆弱性を特定します。
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: ドキュメント
  text: Infrastructure overlay
- link: /datadog_cloudcraft/overlays/observability/
  tag: ドキュメント
  text: Agent overlay
- link: /datadog_cloudcraft/overlays/ccm/
  tag: ドキュメント
  text: Cloud Cost Management overlay
- link: /security/
  tag: ドキュメント
  text: Cloud Security
title: セキュリティ
---
## 概要 {#overview}

<div class="alert alert-info">Security overlay は、vSphere アカウントでは利用できません。</div>

Security overlay は、アーキテクチャ内の潜在的なセキュリティ上のリスクを強調表示し、リソースをリージョン、VPC、セキュリティグループごとにグループ化します。Cloud Security によって検出されたセキュリティ上の問題を表示し、以下の作業を支援します。

- インフラストラクチャ図上で直接セキュリティ問題を特定する
- 検出結果を状況に照らして分析し、修復の優先順位を決定できるようにする: 
  - 設定ミス
  - アイデンティティリスク
  - 機密データ (S3 バケットのみ)
- アプリケーションをデプロイする前にセキュリティ体制を評価する

このビューは、ペネトレーションテストやセキュリティ監査中に攻撃対象領域をマッピングするのに最適です。図を簡潔に保つため、EBSボリュームやNATゲートウェイなどのコンポーネントは除外されています。

## 設定ミスとアイデンティティリスクの調査 {#investigate-misconfigurations-and-identity-risks}

デフォルトでは、Security overlay に [Critical](重大)、[High](高)、[Medium](中) の深刻度の設定ミスやアイデンティティリスクが表示され、図の右下にある凡例でフィルタリングできます。図の上部にある [{{< ui >}}Misconfigurations{{< /ui >}}]、[{{< ui >}}Vulnerabilities{{< /ui >}}]、[{{< ui >}}Identity Risks{{< /ui >}}]、[{{< ui >}}Sensitive Data{{< /ui >}}] ボタンを使用して、検出結果の種類を切り替えます。

検出結果があるリソースをクリックしてミニパネルを開き、[{{< ui >}}View Full Details{{< /ui >}}] をクリックして詳細を表示するサイドパネルを開くと、図から離れずに詳しく調査できます。[{{< ui >}}Investigate{{< /ui >}}] をクリックすると、検出結果の詳しい背景情報や修正方法を確認できます。

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_overlay_misconfigurations_4.png" alt="[Misconfigurations](設定ミス) が選択され、リソースのサイドパネルが開いた Cloudcraft の Security overlay で、[Security overlay] ボタンと [Investigate](調査) ボタンが強調表示されています。" style="width:100%;" >}}

## 機密データの調査 {#investigate-sensitive-data}

**注**: 機密データの表示は、AWS アカウントでのみ利用できます。

S3 バケットで検出された機密データを確認できます。機密データの検出結果があるバケットをクリックして検出件数を示すミニパネルを開き、[{{< ui >}}View Full Details{{< /ui >}}] をクリックして機密データが検出されたバケット内のファイルを一覧表示するサイドパネルを開きます。ファイル名にカーソルを合わせ、対応する [{{< ui >}}Inspect in AWS{{< /ui >}}] ボタンをクリックします。

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_overlay_sensitive_data_4.png" alt="[Sensitive Data](機密データ) が選択され、S3 バケットのサイドパネルが開いた Cloudcraft の Security overlay で、[Sensitive Data] タブと [Inspect in AWS](AWS で検査) ボタンが強調表示されています。" style="width:100%;" >}}

## 脆弱性の調査 {#investigate-vulnerabilities}

EC2 インスタンスに関連するセキュリティ脆弱性の検出結果を確認します。脆弱性が検出されたインスタンスをクリックして深刻度別の脆弱性の件数を示すミニパネルを開き、[{{< ui >}}View Full Details{{< /ui >}}] をクリックして深刻度、影響を受けるパッケージ、エクスプロイトの状況など、脆弱性の詳細データを表示するサイドパネルを開きます。さらに詳しく分析するには、[{{< ui >}}Investigate{{< /ui >}}] をクリックして脆弱性に関する詳しい情報を確認し、対処方法を調べます。

{{< img src="datadog_cloudcraft/overlays/cloudcraft_security_vuln_4.png" alt="[Vulnerabilities](脆弱性) が選択され、EC2 インスタンスのサイドパネルが開いた Cloudcraft の Security overlay で、[Vulnerabilities] ボタンと [Investigate] ボタンが強調表示されています。" style="width:100%;" >}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}