---
description: End User Device Monitoring を設定して、従業員のデスクトップやラップトップからパフォーマンスと接続に関するデータを収集します。
further_reading:
- link: /infrastructure/end_user_device_monitoring/
  tag: ドキュメント
  text: End User Device Monitoring
title: End User Device Monitoring のセットアップ
---
従業員のデスクトップやラップトップに Datadog Agent を設定して、[End User Device Monitoring データ][11]を収集します。

## サポートされているプラットフォーム {#supported-platforms}

- Windows 10 以降
- macOS 13 以降

## 権限 {#permissions}

以下の権限によって、End User Device Monitoring へのアクセスが制御されます。

| 名前 | 説明 | デフォルトのロール |
| --- | --- | --- |
| End User Devices Read (`end_user_devices_read`) | コマンドセンター、サマリー、デバイスエクスプローラーを含む End User Device Monitoring を表示します。| Datadog Standard Role |
| End User Devices Config Read (`end_user_devices_config_read`) | End User Device Monitoring の組織設定を表示します。| Datadog Admin Role |
| End User Devices Config Write (`end_user_devices_config_write`) | End User Device Monitoring の組織設定を変更します。| Datadog Admin Role |

Datadog Standard Role には、End User Devices Read が含まれています。Datadog Admin Role には、これら 3 つの権限すべてが含まれています。組織で[カスタムロール][23]を使用している場合は、User Access Manage 権限を持つ管理者が、End User Device Monitoring を使用するロールにこれらの権限を追加する必要があります。詳細については、[Datadog Role Permissions][24]を参照します。

End User Device Monitoring が完全に機能するためには、他の Datadog 製品の権限も必要です。

Command Center には、**Work Items Read** (`cases_read`) と **Work Items Write** (`cases_write`) が必要です。

ID マッピングには、操作に応じて **Reference Tables Read** (`reference_tables_read`) または **Reference Tables Write** (`reference_tables_write`) が必要です。構成された参照テーブルへのアクセス制限も適用されます。

以下の権限は、End User Device Monitoring への基本的なアクセスではなく、対応する機能に適用されます。

- Network Path データには、**Network Path Data Read** (`network_path_config_read`) が必要です。
- ネットワークデバイスおよびアクセスポイント情報には、**NDM Read** (`ndm_devices_read`) が必要です。
- ネットワーク接続データには、組織でネットワーク接続権限の強制が有効になっている場合、**Network Connections Read** (`network_connections_read`) が必要です。

## Datadog Agent のセットアップ {#set-up-the-datadog-agent}

お使いのプラットフォームのセットアップ手順に従います。
- [macOS][14]
- [Windows][15]

## 次のステップ {#next-steps}

監視対象デバイスから追加データを収集するには、以下の機能またはインテグレーションを 1 つ以上有効にします。

- [Live Processes][5]
- [Logs][6]
- [macOS][21] または [Windows][22] での [Network Path][7]
- [WiFi/WLAN integration][8]
- [Windows Crash Detection integration][9]
- [Windows Event Log][13]

## はじめに {#getting-started}
デバイスのデータが表示され始めたら、以下の方法で End User Devices の調査を開始します。
1. **Reference Table を使用してデバイスをエンドユーザーにマッピングする。**[Settings](設定) ページで [Edit](編集) をクリックし、ホスト名などのデバイス識別子と、名前、メールアドレス、チームなどのユーザー属性とのマッピングをアップロードします。
2. **Bits にデバイスの状態や傾向について尋ねる。**[Bits Chat][16] を開き、自然言語でフリートに関する質問をします。例えば、どのデバイスが最も CPU を使用しているか、どのラップトップのバッテリー容量が低下しているか、どのユーザーの接続が切断されたかなどを尋ねることができます。
3. **Datadog MCP Server を使用してデバイスデータをクエリする。**Cursor や Claude などの AI クライアントを [Datadog MCP Server][17] に接続し、そのクライアントを通じてデバイスのメトリクス、ログ、および関連するテレメトリを取得します。開始するには、[Datadog MCP Server のセットアップ][18]を参照します。
4. **バッテリーの状態を確認する。**最大容量、サイクルカウント、充電状態などの[バッテリーメトリクス][20]を使用してダッシュボードを作成し、交換が必要なノートパソコンを特定します。
5. **宛先までのレイテンシーを追跡する。**監視対象の [macOS][21] または [Windows][22] デバイスで [Network Path][7] を設定し、デバイスから SaaS アプリケーションなどの宛先までのレイテンシーを測定して、遅延が発生しているホップを特定します。基本的な動的テストでは、観測されたトラフィックから 1 時間あたり最大 20 件の宛先を選択します (Agent v7.85 以降が必要です)。例については、[ユーザーデバイスから SaaS アプリケーションへのネットワークパスをトレースする][19]を参照します。


## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[5]: /ja/infrastructure/process/
[6]: /ja/logs/
[7]: /ja/network_monitoring/network_path/setup/
[8]: /ja/integrations/wlan/
[9]: /ja/integrations/wincrashdetect/
[11]: /ja/infrastructure/end_user_device_monitoring/
[13]: /ja/integrations/event-viewer/?tab=logs
[14]: /ja/infrastructure/end_user_device_monitoring/setup/macos/
[15]: /ja/infrastructure/end_user_device_monitoring/setup/windows/
[16]: /ja/bits_ai/bits_chat/
[17]: /ja/mcp_server/
[18]: /ja/mcp_server/setup/
[19]: /ja/infrastructure/end_user_device_monitoring/#trace-network-paths-from-user-devices-to-saas-applications
[20]: /ja/integrations/battery/#data-collected
[23]: /ja/account_management/rbac/permissions/#custom-roles
[24]: /ja/account_management/rbac/permissions/#end-user-device-monitoring
[21]: /ja/infrastructure/end_user_device_monitoring/setup/macos/#set-up-network-path
[22]: /ja/infrastructure/end_user_device_monitoring/setup/windows/#set-up-network-path