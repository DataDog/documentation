---
algolia:
  tags:
  - synthetics
aliases:
- /ja/integrations/synthetics/
cascade:
  algolia:
    rank: 70
description: 自動テストを使用して、システムとアプリケーションの最も重要な部分が世界各地で正常に稼働していることを確認します。
further_reading:
- link: /synthetics/guide/
  tag: ドキュメント
  text: Synthetic Monitoring ガイド
- link: https://learn.datadoghq.com/courses/getting-started-with-synthetic-browser-testing
  tag: ラーニングセンター
  text: 'Datadog ラーニングセンター: Synthetic ブラウザテストを始める'
- link: https://dtdg.co/fe
  tag: Foundation Enablement
  text: Synthetic テスト能力を高めるためのインタラクティブなセッションに参加する
- link: https://www.datadoghq.com/blog/network-test-protocols/
  tag: ブログ
  text: Datadog で、TCP、UDP、および ICMP を使用してネットワークパスをテストする
- link: https://www.datadoghq.com/blog/http-security-headers-synthetic-tests/
  tag: ブログ
  text: Synthetic テストを使用して HTTP ヘッダーを保護する方法
- link: https://www.datadoghq.com/blog/synthetic-monitoring-updates/
  tag: ブログ
  text: Datadog Synthetic Monitoring を使用して、ユーザー体験に関する重要なインサイトをより迅速に得る
- link: https://www.datadoghq.com/blog/smoke-testing-synthetic-monitoring/
  tag: ブログ
  text: Synthetic Monitoring を使用して効率的な UX スモークテストを作成する方法
- link: https://www.datadoghq.com/blog/slo-synthetic-monitoring/
  tag: ブログ
  text: Datadog Synthetic Monitoring を使用して SLO の精度とパフォーマンスを向上させる
- link: https://www.datadoghq.com/blog/mobile-apps-synthetic-tests/
  tag: ブログ
  text: モバイルアプリ向けの信頼性が高く正確な Synthetic テストを構築する方法
- link: https://www.datadoghq.com/blog/ambassador-browser-tests/
  tag: ブログ
  text: クライアントが Datadog を使ってブラウザテストをスケールするのを手助けした方法
- link: https://www.datadoghq.com/blog/datadog-terraform-synthetic-testing/
  tag: ブログ
  text: Datadog Synthetic Monitoring と Terraform を使用して Synthetic テストインフラストラクチャーを自動化する
- link: https://www.datadoghq.com/blog/simplifying-troubleshooting-with-synthetic-monitoring
  tag: ブログ
  text: Datadog Synthetic Monitoring を使用してユーザージャーニー全体のトラブルシューティングを簡素化する
- link: https://www.datadoghq.com/blog/rum-product-analytics-bridging-teams
  tag: ブログ
  text: 'パフォーマンスからインパクトへ: 共有コンテキストを通じてフロントエンドチームをつなぐ'
- link: https://app.datadoghq.com/release-notes?category=Synthetic%20Monitoring
  tag: リリースノート
  text: Datadog Synthetic Monitoring の最新リリースをチェックしてください。(アプリログインが必要です)
title: Synthetic Testing とモニタリング
---
{{< learning-center-callout header="イネーブルメントウェビナーセッションに参加する" hide_image="true" btn_title="サインアップ" btn_url="https://www.datadoghq.com/technical-enablement/session/synthetics/">}}
  基礎イネーブルメントセッションを確認し、登録してください。Datadog Synthetic Monitoring が、コードなしで API、ブラウザ、モバイルテストを作成し、ユーザーフローやアプリケーション、主要エンドポイント、ネットワーク層へのリクエストを自動的にシミュレートするプロアクティブな監視ソリューションであることを学びましょう。
{{< /learning-center-callout >}}

{{< partial name="synthetics/access-token-enforcement.html" >}}

Synthetic テストを使用すると、**世界中からのシミュレートされたリクエストとアクション**を使用して、システムやアプリケーションのパフォーマンスを観察できます。Datadog は、バックエンドからフロントエンドまで、さまざまなネットワークレベル (`HTTP`、`SSL`、`DNS`、`WebSocket`、`TCP`、`UDP`、`ICMP`、および `gRPC`) において、制御された安定した方法でウェブページや API のパフォーマンスを追跡し、回帰、壊れた機能、高い応答時間、予期しないステータスコードなどの異常な動作について警告します。

キーエンドポイントとユーザージャーニーで **SLO を計算**することで、アプリケーションのパフォーマンス目標を達成しやすくなり、最終的に一貫したカスタマーエクスペリエンスを提供することができます。

Synthetic テストは、[Datadog アプリケーション][1]、[API][2]、[Terraform][3] で作成することが可能です。

## API テストとマルチステップ API テストをセットアップする {#set-up-api-tests-and-multistep-api-tests}

API テストを使用すると、[シングル][4]または[チェーン][5]リクエストを起動して、さまざまなネットワークレベル ([HTTP テスト][6]、[SSL テスト][7]、[DNS テスト][8]、[WebSocket テスト][9]、[TCP テスト][10]、[UDP テスト][11]、[ICMP テスト][12]、[gRPC テスト][13]) で主要システムの検証を実行できます。

{{< img src="synthetics/api_tests/api_test_shopist.png" alt="グローバルアップタイム、アラートタイムライン、および最新のテスト実行のリストが表示されたアクティビティタブを示す HTTP API テスト詳細ページ" style="width:100%;">}}

## ブラウザテストを記録する {#record-browser-tests}

[Synthetic ブラウザテスト][14]を使用して、世界中の Web ページを顧客がどのように体験するかをエンドツーエンドで監視します。

{{< img src="synthetics/browser_test.mp4" alt="ブラウザテスト" video=true style="width:100%;">}}

## モバイルアプリケーションテストを記録する {#record-mobile-application-tests}

[Synthetic モバイルアプリケーションテスト][21]を使用して、顧客が異なるデバイスタイプから iOS と Android アプリケーションをエンドツーエンドでどのように体験するかを監視します。

{{< img src="synthetics/mobile_app_tests.png" alt="Synthetic Mobile テストの録画ワークフローの例" style="width:100%;">}}

## ネットワークパステストを作成する {#create-network-path-tests}

管理されたロケーションから [Synthetic network path tests][25] を作成し、TCP、UDP、ICMP チェックを実行し、グローバルエンドポイント間のパケットルートを可視化します。

{{< img src="synthetics/network_tests/syn_network_path.png" alt="Synthetic TCP ネットワークテストの例" style="width:100%;">}}
## テストスイート {#test-suites}

[Synthetic テストスイート][26]を使用して、ユーザージャーニー、環境、ロケーション、サービス、またはチームごとに論理的にグループ化された複数のテストを整理し、管理とトラブルシューティングを効率化します。

{{< img src="synthetics/test_suites/test_suite_summary.png" alt="Synthetic Monitoring テストスイートの概要ページ" style="width:100%;">}}

## Bits Testing と目標ベースのテストを確認する {#explore-bits-testing-and-goal-based-testing}

[Bits Testing][27] を使用してアプリケーションを確認し、重要なユーザージャーニーをマッピングし、それらをカバーする Synthetic テストを生成します。非決定論的なエージェント型テストを使用してユーザーが目標に到リーチできることを検証する[目標ベースのテスト][28]も含まれます。

{{< img src="synthetics/bits_testing/bits_testing_landing.png" alt="必要なテストカバレッジを記述するためのプロンプトが表示された Bits Testing ランディングページ" style="width:100%;">}}

## プライベートロケーションを起動する {#launch-private-locations}

[Synthetic プライベートロケーション][15]を使用すれば、内部 API と Web サイトを監視したり、ビジネスにミッションクリティカルな領域にカスタムロケーションを作成したりすることができます。

{{< img src="synthetics/private_locations.png" alt="プライベートロケーション" style="width:100%;">}}

## データとトレースを接続する {#connect-data-and-traces}

[Synthetic テストと APM トレース間のインテグレーション][16]を利用すれば、フロントエンド、ネットワーク、バックエンドリクエスト全体の障害の根本的な原因を見つけることができます。

{{< img src="synthetics/apm/synthetics_apm_new.mp4" alt="失敗した API テスト: トレースタブのサイドパネルに、テスト実行によって生成された APM トレースが複数サービス間でのスパンを色分けして表示されているところ" video=true style="width:100%;">}}

## すぐに使えるダッシュボードにアクセスする {#access-out-of-the-box-dashboards}

API テスト、マルチステップ API テスト、ブラウザテスト、プライベートロケーションのパフォーマンス情報や、Datadog のイベントを[すぐに使える Synthetic ダッシュボード][17]で分析します。

{{< img src="synthetics/dashboards/test_dashboard.png" alt="Synthetic Monitoring と Continuous Testing の概要ダッシュボード" style="width:100%;">}}

## Synthetic Monitoring & Testing Results Explorer を使用する {#use-the-synthetic-monitoring-testing-results-explorer}

Synthetic テストの実行や、CI/CD パイプラインで実行されているテストのバッチに対して、[検索クエリおよび視覚化][20]を作成します。

{{< img src="continuous_testing/explorer_ci_batches_1.png" alt="Continuous Testing Explorer" style="width:100%;">}}

## テストカバレッジを追跡する {#track-testing-coverage}

[アプリケーションの最も重要なワークフローを確実にテストする][22]ことで、テストスイートを最適化します。

{{< img src="synthetics/test_coverage/test_coverage.png" alt="Continuous Testing Explorer" style="width:100%;">}}

## Synthetic Monitoring 通知 {#synthetic-monitoring-notifications}

Synthetic モニターを使用して、Synthetic Monitoring テストが失敗したときに通知を送信するように強化します。以下の機能が利用可能です。

事前入力されたモニターメッセージ
: 事前入力されたモニターメッセージは、Synthetic テストアラートのための構造化された出発点を提供します。各メッセージには、標準化されたタイトル、要約、およびテストメタデータを含むフッターが含まれており、一目でアラートを理解しやすくなっています。

テンプレート変数
: テンプレート変数を使用すると、モニター通知にテスト固有のデータを動的に挿入できます。これらの変数は、`synthetics.attributes` オブジェクトから取得されます。

高度な使用方法
: 高度な使用方法には、より深いテストインサイトを引き出したり、ハンドルバーテンプレートを使用して複雑なメッセージを構造化したりする技術が含まれます。

条件付きアラート
: 条件付きアラートを使用すると、特定のテスト結果や失敗条件に基づいてモニター通知の内容を変更できます。

詳しくは、[Synthetic Monitoring 通知][24]をご覧ください。

## バージョン履歴 {#version-history}

[Synthetic Monitoring でのバージョン履歴][23]を使用して、テストの以前のバージョンを実行したり、テストを保存された任意のバージョンに復元したり、新しい Synthetic Monitoring テストを作成するためにバージョンをクローンしたりできます。

## 始める準備はできましたか。{#ready-to-start}

最初の Synthetic テストを作成し、Web アプリケーションの監視を行う方法については、[Synthetic Monitoring の概要][18]をご覧ください。次に、[プライベートロケーションの概要][19]を参照して、プライベートロケーションを作成し、プライベートロケーションで Synthetic テストを実行する方法を確認してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: https://app.datadoghq.com/synthetics/create#
[2]: /ja/api/latest/synthetics/#create-an-api-test
[3]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/synthetics_test
[4]: /ja/synthetics/api_tests/
[5]: /ja/synthetics/multistep
[6]: /ja/synthetics/api_tests/http_tests
[7]: /ja/synthetics/api_tests/ssl_tests
[8]: /ja/synthetics/api_tests/dns_tests
[9]: /ja/synthetics/api_tests/websocket_tests
[10]: /ja/synthetics/api_tests/tcp_tests
[11]: /ja/synthetics/api_tests/udp_tests
[12]: /ja/synthetics/api_tests/icmp_tests
[13]: /ja/synthetics/api_tests/grpc_tests
[14]: /ja/synthetics/browser_tests
[15]: /ja/synthetics/private_locations
[16]: /ja/synthetics/apm/
[17]: /ja/synthetics/dashboards/
[18]: /ja/getting_started/synthetics
[19]: /ja/getting_started/synthetics/private_location
[20]: /ja/continuous_testing/explorer/
[21]: /ja/mobile_testing
[22]: /ja/synthetics/test_coverage
[23]: /ja/synthetics/guide/version_history/
[24]: /ja/synthetics/notifications/
[25]: /ja/synthetics/network_path_tests/
[26]: /ja/synthetics/test_suites/
[27]: /ja/synthetics/bits_testing/
[28]: /ja/synthetics/goal_based_testing/