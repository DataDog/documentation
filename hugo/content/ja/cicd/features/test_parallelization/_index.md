---
aliases:
- /ja/tests/test_parallelization/
description: Test Optimization のデータを使用して、テストファイルを CI ノードやワーカーに分散させることで、CI のテスト時間を短縮します。
further_reading:
- link: https://www.datadoghq.com/blog/ci-cd-optimization/
  tag: ブログ
  text: Datadog CI/CD Optimization を使用して、より迅速なリリース、信頼性の向上、および CI コストの管理を実現します。
title: Test Parallelization
---
## 概要 {#overview}

Test Parallelization は、テストファイルを CI ノードやローカルワーカー間でバランスよく分散させることで、テスト実行時間を短縮し、CI リソースをより効率的に使用できるようにします。Test Optimization のテスト実行時間データを使用してワークロードを調整し、CI ノードがほぼ同時に終了するようにします。

Test Parallelization と [Test Impact Analysis][1] を組み合わせることで、CI コストをさらに削減できます。Test Impact Analysis は、コード変更の影響を受けないテストをスキップします。Test Parallelization は、残りのワークロードに合わせて CI ノード数を自動的にスケールダウンします。これにより、不要なランナーのプロビジョニングやセットアップにかかるコストと時間を削減できます。

## セットアップ {#setup}

Test Parallelization をセットアップする前に、[Test Optimization][2] をセットアップします。Test Parallelization と併用する場合は、必要に応じて [Test Impact Analysis][1] もセットアップします。次に、[CI プロバイダー、言語、フレームワークを選択][3] し、手順に従います。

## 互換性 {#compatibility}

Test Parallelization は、以下の言語およびフレームワークでサポートされています。

| 言語 | フレームワーク | 最小ライブラリバージョン |
| -------- | ---------- | ----------------------- |
| Ruby     | RSpec, Minitest | `datadog-ci` gem `1.42.0` 以降 |
| Python   | pytest | `ddtrace` package `4.11.0` 以降 |
| JavaScript | Cucumber.js, Cypress, Jest, Mocha, Playwright, Vitest, WebdriverIO | `dd-trace` package `6.14.0` 以降 |

[WebdriverIO](/tests/test_parallelization/setup/?prog_lang=javascript&platform=webdriverio#webdriverio) は、Mocha または Jasmine を使用したローカルランナーが必要です。

## 仕組み {#how-it-works}

Test Parallelization では、`ddtest` CLI を使用してテストの計画と実行を行います。

1. `ddtest plan` を 1 回実行し、そのワークフロー、スイート、実行環境用の新しい `.testoptimization/` プランを作成します。
2. テストを実行する各 CI ジョブと `.testoptimization/` ディレクトリを共有します。
3. 各 CI ジョブで `ddtest run --ci-node <CI_NODE_INDEX>` を実行し、その CI ノードに割り当てられたファイルのみを実行します。

シングルノードおよびマルチノードの例については、[Set Up Test Parallelization][3] を参照してください。

## 次のステップ {#next-steps}

{{< whatsnext desc="ddtest をインストールし、CI プロバイダーを設定して、Test Parallelization によるテストファイルの分割方法をカスタマイズします。" >}}
{{< nextlink href="/tests/test_parallelization/setup/" >}}Test Parallelization のセットアップ{{< /nextlink >}}
{{< nextlink href="/tests/test_parallelization/configuration/" >}}Test Parallelization の構成{{< /nextlink >}}
{{< nextlink href="/tests/test_parallelization/best_practices/" >}}Test Parallelization のベストプラクティス{{< /nextlink >}}
{{< nextlink href="/tests/test_parallelization/troubleshooting/" >}}Test Parallelization のトラブルシューティング{{< /nextlink >}}
{{< /whatsnext >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tests/test_impact_analysis/
[2]: /ja/tests/setup/
[3]: /ja/tests/test_parallelization/setup/