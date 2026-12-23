<!--
This partial contains setup instructions for the Roku SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

このページでは、Datadog Roku SDK を使用して Roku チャンネルをインスツルメントする方法について説明します。

Roku SDK は、Roku OS 10 以降の BrightScript チャンネル向けに、[Real User Monitoring (RUM)][1]、[エラー追跡][2]、および [プロダクト分析][6] をサポートしています。

## セットアップ {% #setup %}

{% stepper %}

{% step title="依存関係を追加する" %}
#### ROPM を使用する (推奨) {% #using-ropm-recommended %}

`ROPM` は、Roku プラットフォーム用のパッケージマネージャー (NPM ベース) です。Roku プロジェクトでまだ `ROPM` を使用していない場合は、その [入門ガイド][3] をお読みください。プロジェクトで `ROPM` を使用するように設定した後、次のコマンドを使用して Datadog の依存関係をインストールできます。

```shell
ropm install datadog-roku
```

#### 手動でセットアップする {% #setup-manually %}

プロジェクトで `ROPM` を使用していない場合は、[Roku SDK][4] の zip アーカイブをダウンロードしてライブラリを手動でインストールします。
そのアーカイブをプロジェクトのルートフォルダーに解凍します。

プロジェクトの `components` フォルダーと `source` フォルダーの両方に `roku_modules/datadogroku` サブフォルダーがあることを確認してください。
{% /step %}

{% step title="SDK を初期化する" %}

初期化スニペットで、環境名を設定します。詳細については、[タグの使用][5] を参照してください。

```vb.net
sub RunUserInterface(args as dynamic)
    screen = CreateObject("roSGScreen")
    scene = screen.CreateScene("MyScene")
    screen.show()

    datadogroku_initialize({
        clientToken: "<CLIENT_TOKEN>",
        applicationId: "<APPLICATION_ID>",
        site: "{% region-param key="roku_site" /%}",
        env: "<ENV_NAME>",
        sessionSampleRate: 100, ' the percentage (integer) of sessions to track
        launchArgs: args
    })

    ' complete your channel setup here
end sub
```

セッションのサンプルレートを調整することは可能ですが、Datadogでは保持するデータ量を制御するために[保持フィルター][7]を使用することを推奨しています。
{% /step %}

{% step title="トラッキングへの同意を設定する (GDPR (一般データ保護規則) への準拠)" %}

Roku SDK は、`datadogroku_initialize` を呼び出すとすぐにデータの収集を開始します。GDPR などのデータ保護およびプライバシーポリシーを遵守するため、ユーザーがデータ収集に同意した後にのみ SDK を初期化します。

{% /step %}

{% step title="RUM を有効にしてデータの送信を開始する" %}

SDK を初期化すると、RUM が有効になります。次のステップについては、[Datadog RUM モジュールを有効にする][8] を参照してください。

{% /step %}

{% /stepper %}

## デバイスがオフラインのときにデータを送信する {% #sending-data-when-device-is-offline %}

RUMは、ユーザーのデバイスがオフラインのときでもデータの可用性を確保するのに役立ちます。ネットワーク環境が悪い場合やデバイスのバッテリー残量が少なすぎる場合は、すべての RUM イベントがまずローカルデバイスにバッチで保存されます。

各バッチはインテーク仕様に従います。Datadog SDK がエンドユーザーのエクスペリエンスに影響を与えないように、ネットワークが利用可能になり、バッテリー残量が十分になるとすぐに送信されます。アプリケーションがフォアグラウンドにあるときにネットワークが利用できない場合、またはデータのアップロードに失敗した場合は、正常に送信できるようになるまでバッチが保持されます。
 
つまり、ユーザーがオフライン中にアプリケーションを開いた場合でも、データが失われることはありません。SDK がディスク容量を過度に使用しないように、古くなったディスク上のデータは自動的に破棄されます。

[1]: /ja/real_user_monitoring/
[2]: /ja/error_tracking/frontend/mobile/roku/
[3]: https://github.com/rokucommunity/ropm
[4]: https://github.com/DataDog/dd-sdk-roku
[5]: /ja/getting_started/tagging/using_tags/#rum--session-replay
[6]: /ja/product_analytics/
[7]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[8]: /ja/real_user_monitoring/setup/enable_rum/?platform=roku
