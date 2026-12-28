<!--
This partial contains instructions for enabling RUM with the .NET MAUI SDK.
-->

[.NET MAUI SDK を初期化した](/real_user_monitoring/setup/install/)後、`DdRum.Enable` を呼び出すか、`UseDatadogRum` ビルダー拡張機能を使用して、RUM モジュールを有効にし、データの送信を開始します: 

```csharp
DdRum.Enable(new DdRumConfiguration { ApplicationId = "<APPLICATION_ID>" });
```

RUM が有効な場合、SDK はビュー、ユーザー操作、ネットワークリクエスト、エラーを自動的に追跡します。
