---
description: Roku チャンネルからログを収集します。
further_reading:
- link: https://github.com/DataDog/dd-sdk-roku
  tag: ソースコード
  text: dd-sdk-roku のソースコード
- link: logs/explorer
  tag: ドキュメント
  text: ログの調査方法を学ぶ
site_support_id: roku_log_collection
title: Roku ログ収集
---
{{< site-region region="us,us3,us5,eu,ap1,ap2,uk1" >}}
<div class="alert alert-info">Roku ログ収集はプレビュー版です。</div>
{{< /site-region >}}

[Datadog の `dd-sdk-roku` ロギングライブラリ][1]を使用して Roku チャンネルから Datadog にログを送信し、以下の機能を活用します: 

* JSON 形式のログをネイティブに Datadog へ送信できます。
* 送信する各ログに `context` とその他のカスタム属性を追加できます。
* 実際のクライアント IP アドレスと User-Agent を記録します。
* 自動バルク送信によりネットワーク使用量を最適化します。

## セットアップ {#setup}

1. `ROPM` を使用してプロジェクトに依存関係を追加するか、[最新の zip アーカイブ][7]をダウンロードしてプロジェクトに展開します。

    ```shell
    ropm install datadog-roku
    ```

2. [Datadog クライアントトークン][2]と、Datadog UI で新しい RUM アプリケーションを作成したときに生成されるアプリケーション ID を使用して、ライブラリを初期化します(詳細については、[Roku RUM 収集の開始方法][6]を参照します)。セキュリティ上の理由からクライアントトークンを使用する必要があります: Roku チャンネルのパッケージ内でクライアント側に公開されるため、`dd-sdk-roku` ライブラリの設定に [Datadog API キー][3]を使用することはできません。

   クライアントトークンの設定について詳しくは、[クライアントトークンのドキュメント][2]を参照します。

```brightscript
sub RunUserInterface(args as dynamic)
    screen = CreateObject("roSGScreen")
    scene = screen.CreateScene("MyScene")
    screen.show()

    datadogroku_initialize({
        clientToken: "<CLIENT_TOKEN>",
        applicationId: "<APPLICATION_ID>"
        site: "{{< region-param key=roku_site >}}",
        env: "<ENV_NAME>",
        sessionSampleRate: 100, ' the percentage (integer) of sessions to track
        launchArgs: args
    })

    ' complete your channel setup here
end sub
```


3. (任意) アプリケーションを作成する際、グローバルノードの `datadogVerbosity` 属性を設定すると、開発ログを有効にできます。ライブラリ内のすべての内部メッセージのうち、指定されたレベル以上の優先度を持つものが、Roku デバイスの telnet 出力にログとして記録されます。

   ```brightscript
   ' 0 = none; 1 = error; 2 = warning; 3 = info; 4 = verbose;
   m.globalNode.addFields({ datadogVerbosity: 2 }) 
   ```

4. 以下のいずれかの関数を使用して、カスタムログエントリを Datadog に直接送信します: 

    ```brightscript
    msg = "A log message"
    m.global.datadogLogsAgent.callfunc("logOk", msg, {})
    m.global.datadogLogsAgent.callfunc("logDebug", msg, {})
    m.global.datadogLogsAgent.callfunc("logInfo", msg, {})
    m.global.datadogLogsAgent.callfunc("logNotice", msg, {})
    m.global.datadogLogsAgent.callfunc("logWarn", msg, {})
    m.global.datadogLogsAgent.callfunc("logError", msg, {})
    m.global.datadogLogsAgent.callfunc("logCritical", msg, {})
    m.global.datadogLogsAgent.callfunc("logAlert", msg, {})
    m.global.datadogLogsAgent.callfunc("logEmergency", msg, {})
    ```
   

5. (任意) ログメッセージとともに連想配列を指定すると、送信されるログに属性を追加できます。AssocArray の各エントリは、属性として追加されます。

   ```brightscript
    m.global.datadogLogsAgent.callfunc(
        "logInfo", 
        "Video started", 
        { video_id: 42, video_type: "advert"}
    )
   ```

## バッチ収集 {#batch-collection}

すべてのログは、まずローカルデバイスにバッチ単位で保存されます。各バッチは、取り込み仕様に従います。ネットワークが利用可能になり次第、送信されます。チャネルが開いている間にネットワークが利用できない場合、またはデータのアップロードが失敗した場合、そのバッチは正常に送信できるようになるまで保持されます。

SDK がディスク容量を過度に使用しないように、ディスク上のデータは古くなりすぎると自動的に破棄されます。

**注**: Datadog にアップロードされるまで、データはチャネルの[キャッシュディレクトリ][8]に平文で保存されますが、他のアプリケーションからは読み取れません。OS はいつでもデータを削除できるため、まれにデータが失われる可能性があります。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-roku
[2]: /ja/account_management/api-app-keys/#client-tokens
[3]: /ja/account_management/api-app-keys/#api-keys
[4]: /ja/logs/processing/attributes_naming_convention/
[5]: /ja/tagging/
[6]: /ja/real_user_monitoring/setup/install/?platform=roku
[7]: https://github.com/DataDog/dd-sdk-roku/releases
[8]: https://developer.roku.com/fr-fr/docs/developer-program/getting-started/architecture/file-system.md#cachefs