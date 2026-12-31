## 自動エラーレポート {% #automated-error-reporting %}

RUM を有効にすると、Roku SDK はクラッシュを自動的にキャプチャし、次にチャンネルが起動したときに報告します。

## 手動エラーレポート {% #manual-error-reporting %}

操作で例外が発生する可能性がある場合は、その例外を Datadog に転送して報告します。

```text
try
    doSomethingThatMightThrowAnException()
catch error
    m.global.datadogRumAgent.callfunc("addError", error)
end try
```

Roku OS 13 以降では、各スタックトレースフレームのファイルパス、行番号、およびコードスニペットにアクセスできます。以前の OS バージョンでの制限事項については、[Roku Crash Reporting and Error Tracking][1] を参照してください。

収集される属性については、[Data Collected][2] を参照してください。

## デバッグシンボルをアップロードして難読化を解除したスタックトレースを取得する {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Roku SDK では、シンボルのアップロードは必要ありません。Roku OS 13 以降では、クラッシュレポートとエラーに、各スタックトレースフレームのファイルパス、行番号、およびコードスニペットが含まれます。それより前の Roku OS バージョンでは、スタックトレースは空になります。詳細については、[Roku Crash Reporting and Error Tracking][1] を参照してください。

[1]: /ja/error_tracking/frontend/mobile/roku/
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=roku#error-attributes
