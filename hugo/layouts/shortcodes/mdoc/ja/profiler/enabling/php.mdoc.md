<!--
PHP profiler setup — self-contained.
PHP installs through a setup script rather than a tracer library, so the library
intro from other language partials is omitted.
No Configuration section: all configuration is shown inline in Installation.
-->

## 要件 {% #requirements %}

すべての言語における最小および推奨のランタイムバージョンとトレーサーバージョンの概要については、「[サポートされている言語とトレーサーのバージョン][1]」をお読みください。

Datadog プロファイラーには、64 ビット Linux 上で動作する PHP 7.1 以上が必要です。

PHP ZTS ビルドは `dd-trace-php`バージョン 0.99 以上でサポートされていますが、PHP デバッグビルドは**サポートされていません**。

{% tabs %}

{% tab label="GNU C Linux" %}
glibc 2.17 以降を搭載したオペレーティングシステムが必要です。この要件を満たすのは、以下のバージョン以降のものです。
  - CentOS 7
  - Debian 8
  - Ubuntu 14.04

{% alert %}
上記のオペレーティングシステムのバージョンはすべてサポート終了 (EOL) を迎えているため、Datadog ではこれらより新しいバージョンの使用を推奨しています。
{% /alert %}
{% /tab %}

{% tab label="Alpine Linux" %}
プロファイラーは musl v1.2 に対してビルドされているため、Alpine Linux のバージョン 3.13 以降が必要です。

また、次のようにして `libgcc_s` をインストールする必要があります。

```shell
apk add libgcc
```
{% /tab %}

{% /tabs %}

以下のプロファイリング機能は、`dd-trace-php` ライブラリの以下の最小バージョンで利用可能です。

| 機能                              | 必要な `dd-trace-php` バージョン |
|--------------------------------------|---------------------------------|
| [トレースとプロファイリングの統合][3] | 0.89.0 以上                           |
| [エンドポイントプロファイリング][4]             | 0.79.0 以上                         |
| [タイムライン][5]                       | 0.98.0 以上                         |
| [Source Code Integration][6]        | 1.13.0 以上                         |

Continuous Profiler は、AWS Lambda などのサーバーレスプラットフォームではサポートされていません。

## インストール {% #installation %}

アプリケーションのプロファイリングを開始するには、次のようにします。

1. Datadog Agent v6 以上がインストールされ、実行されていることを確認します。Datadog では、[Datadog Agent v7 以上][2]の使用を推奨しています。

2. `datadog-setup.php` インストーラーをダウンロードして実行します。

    ```shell
    curl --proto '=https' --tlsv1.2 -sSfLO \
      https://github.com/DataDog/dd-trace-php/releases/latest/download/datadog-setup.php
    ```

    ```shell
    php datadog-setup.php --enable-profiling --php-bin=all
    ```

    This script is interactive and asks which of the detected PHP locations it should install to. At the end of the script, it outputs the non-interactive version of the command arguments for future use.

3. プロファイラーを構成します。

    ```shell
    php datadog-setup.php config set \
      -d datadog.service=app-name \
      -d datadog.env=prod \
      -d datadog.version=1.3.2
    ```

    Apache, PHP-FPM, FrankenPHP, and other servers require a restart after changing the INI settings. See the [configuration docs][7] for more INI settings.

4. `php -v` を実行し、出力に `datadog-profiling` が含まれていることを確認して、プロファイラー拡張機能が読み込まれていることを検証します。

    ```text
    PHP 8.4.13 (cli) (built: Sep  5 2025 11:52:54) (ZTS)
    Copyright (c) The PHP Group
    Zend Engine v4.4.13, Copyright (c) Zend Technologies
        with Zend OPcache v8.4.13, Copyright (c), by Zend Technologies
        with datadog-profiling v1.13.0, Copyright Datadog, by Datadog
    ```

5. オプション: [Source Code Integration][6] をセットアップして、プロファイリングデータを Git リポジトリに接続します。

6. 数分後に、[[Datadog APM] > [Profiler] (プロファイラー) ページ][8]にプロファイルが表示されます。表示されない場合は、[トラブルシューティング][9]ガイドを参照してください。

[1]: /ja/profiler/enabling/supported_versions/
[2]: https://app.datadoghq.com/account/settings/agent/latest?platform=overview
[3]: /ja/profiler/connect_traces_and_profiles/#identify-code-hotspots-in-slow-traces
[4]: /ja/profiler/connect_traces_and_profiles/#break-down-code-performance-by-api-endpoints
[5]: /ja/profiler/profile_visualizations/#timeline-view
[6]: /ja/integrations/guide/source-code-integration/?tab=php
[7]: /ja/tracing/trace_collection/library_config/php/#environment-variable-configuration
[8]: https://app.datadoghq.com/profiling
[9]: /ja/profiler/profiler_troubleshooting/php/
