---
description: Cloudcraft の Agent オーバーレイを使用して、Datadog Agent がインストールされている場所と、ホストごとに有効な機能を確認します。
further_reading:
- link: /datadog_cloudcraft/overlays/infrastructure/
  tag: ドキュメント
  text: インフラストラクチャオーバーレイ
- link: /datadog_cloudcraft/overlays/security/
  tag: ドキュメント
  text: セキュリティオーバーレイ
- link: /datadog_cloudcraft/overlays/ccm/
  tag: ドキュメント
  text: クラウドコスト管理オーバーレイ
- link: /agent/fleet_automation/
  tag: ドキュメント
  text: Fleet Automation
title: Agent
---
## 概要 {#overview}

<div class="alert alert-info">Agent オーバーレイは、vSphere アカウントでは利用できません。</div>

Agent オーバーレイでは、Datadog Agent がインストールされている場所と、Application Performance Monitoring (APM)、Cloud Network Monitoring (CNM)、Log Management など、ホストごとに有効な機能を確認できます。これにより、環境全体における可視性のギャップを評価するのに役立ちます。

## ホストへのアクション {#take-action-on-hosts}

ホストをクリックすると、そのホストの Agent バージョンと有効になっている Datadog 製品が表示されたミニパネルが開きます。ミニパネルで {{< ui >}}View Full Details{{< /ui >}} をクリックすると、Fleet Automation への直接リンクがあるサイドパネルが開き、そこで構成のデプロイや Agent のアップグレードを行うことができます。複数のホストやリソースグループを一括操作のために選択するには、Mac では <kbd>Command</kbd> キー、Windows では <kbd>Control</kbd> キーを押しながら、それぞれをクリックします。

{{< img src="datadog_cloudcraft/overlays/observability_overlay_with_fleet_4.mp4" alt="Cloudcraft の Agent オーバーレイでホストをクリックしてミニパネルを開き、続いてサイドパネルを開いて Fleet Automation で構成をデプロイするか Agent をアップグレードする操作。" video=true >}}

## Datadog のカバレッジの確認 {#view-datadog-coverage}

図の上部で APM、Logs、CNM などの製品を選択すると、その製品がカバーするホストを確認できます。{{< ui >}}Summary{{< /ui >}} を選択すると、Agent がインストールされている場所を確認できます。

### 凡例 {#legend}

図の右下にある凡例には、各状態のホストの台数が表示されます。

| ピンの色 | 説明                                                                                          |
|-----------|------------------------------------------------------------------------------------------------------|
| 緑     | Agent がインストールされており、製品を選択した場合は、その製品がホストをカバーしています                   |
| オレンジ    | Agent はインストールされていますが、選択した製品はホストをカバーしていません。Agent のバージョン表示では、Agent のバージョンが古くなっています。|
| グレー      | Agent がインストールされていません                                                                           |

### 追跡対象機能 {#tracked-features}

Agent オーバーレイは、以下の製品のカバレッジを追跡します: 

| 機能           | 説明                                                        |
|-------------------|--------------------------------------------------------------------|
| Agent バージョン     | Datadog Agent がインストールされているかどうかと、そのバージョンを確認します         |
| GPU Monitoring    | GPU Monitoring のカバレッジ                                            |
| APM               | Application Performance Monitoring (収集されたトレース)              |
| CSPM              | Cloud Security Misconfigurations のカバレッジ                          |
| WP                | Workload Protection のカバレッジ                                       |
| Logs              | Log Management の収集状況                                   |
| CNM               | Cloud Network Monitoring のカバレッジ                                  |
| プロセス           | プロセスモニタリングが有効                                         |
| USM               | Universal Service Monitoring のカバレッジ                           |
| CSM VM ホスト      | ホストでの Cloud Security Vulnerabilities のカバレッジ                |
| CSM VM コンテナ | コンテナでの Cloud Security Vulnerabilities のカバレッジ           |

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}