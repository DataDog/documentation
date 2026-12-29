---
description: 検出された API(アプリケーションプログラミングインターフェース) エンドポイントが公開されているか、認証が必要かを確認します。
title: Endpoint Scanning
---
Endpoint Scanning は、観測されたトラフィックから動作を推測するのではなく、環境の外部から API エンドポイントにリクエストを送信し、その HTTP レスポンスを記録します。その結果、検証済みの認証情報と公開状態のデータが [API Inventory][2] に追加されます。

Endpoint Scanning は `GET` リクエストのみを送信します。`POST`、`PUT`、`PATCH`、`DELETE` のエンドポイントは呼び出さず、エンドポイントのデータも変更しません。

<div class="alert alert-info">Endpoint Scanning は、AAP(App and API Protection) が APM(アプリケーションパフォーマンスモニタリング) トレースから検出したエンドポイントのみをスキャンします。</div>

## Endpoint Scanning が検証する項目{#what-endpoint-scanning-verifies}

スキャンされた各エンドポイントについて、Datadog は以下を記録します。

- **認証ステータス**: エンドポイントに認証が必要かどうか。
- **公開状態**: 資格情報なしでエンドポイントにアクセスできるかどうか。
- **HTTPレスポンスステータス**: エンドポイントから返されたステータスコード。
- **最終評価タイムスタンプ**: エンドポイントが最後にスキャンされた日時。

この情報を使用して、公開されているエンドポイントに優先順位を付け、重要な API で認証が必須になっているか確認し、エンドポイントの動作についてより確かな証拠を基に API の検出結果を調査します。

## Endpoint Scanning の有効化{#enable-endpoint-scanning}

Endpoint Scanning はデフォルトでオフです。有効にするには、次の手順を実行します。

1. [App and API Protection] の設定で、[[API Security Testing][3]](API セキュリティテスト) に移動します。
2. [{{< ui >}}Enable Endpoint Scanning{{< /ui >}}] をオンに切り替えます。

有効にすると、Datadog は対象のエンドポイントをバックグラウンドでバッチごとにスキャンします。エンドポイントは約 7 日ごとに再テストされます。

[1]: /ja/security/application_security/
[2]: /ja/security/application_security/api_posture/api_inventory/
[3]: https://app.datadoghq.com/security/configuration/asm/api-security-testing