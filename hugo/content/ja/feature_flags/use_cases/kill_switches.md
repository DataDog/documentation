---
description: ブール型機能フラグをキルスイッチとして使用し、再デプロイせずに機能を即座に無効化します。
further_reading:
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイド SDK
- link: /change_tracking/change_types/feature_flags/
  tag: ドキュメント
  text: 機能フラグの変更を追跡する
title: キルスイッチ
---
**キルスイッチ**とは、デフォルトの状態が **on** (`true`) であるブール型機能フラグです。`false` を提供するターゲティングルールを追加してキルスイッチを作動させるまで、機能は通常どおり動作します。

デプロイを待たずに Datadog を使用してリスクのある機能や正常に動作しない機能をオフにする必要がある場合は、キルスイッチを使用します。インシデント発生時、これにより運用チームやエンジニアリングチームは、アプリケーションの他の部分を稼働させたまま、顧客への影響を迅速に食い止めることができます。

## キルスイッチの設定 {#set-up-a-kill-switch}

### ステップ 1: ブール型フラグの作成 {#step-1-create-a-boolean-flag}

1. [**[Create Feature Flag](機能フラグを作成)**][1] に移動します。
2. バリアントタイプを [**Boolean**](ブール型) に設定します。
3. フラグを [**Permanent**](永続) としてマークします。
4. [**Variants**](バリアント) セクションで、[**True**](真) バリアントの横にある [**Make Default**](デフォルトに設定) をクリックします。これにより、デフォルトですべての対象に提供される値として `true` が設定されます。

    {{< img src="feature_flags/kill_switch_make_default.png" alt="フラグ作成フォームの [Variants] セクション。ブール型バリアントが表示され、[True] バリアントの横にある [Make Default] が強調表示されています。" style="width:90%;" >}}

5. フラグを保存します。

### ステップ 2: アプリケーションでのフラグの評価 {#step-2-evaluate-the-flag-in-your-application}

機能のコードをブール値の評価で囲み、フォールバック値に `true` を指定します。フラグ設定が利用できない場合、フォールバックによって機能が有効に保たれます: 

{{< programming-lang-wrapper langs="javascript,python,go" >}}

{{< programming-lang lang="javascript" >}}

```javascript
import { OpenFeature } from '@openfeature/web-sdk';

const client = OpenFeature.getClient();
const fallback = true;
const showFeature = await client.getBooleanValue('my-kill-switch-flag', fallback);

if (showFeature) {
  // Feature code here
}
```

{{< /programming-lang >}}

{{< programming-lang lang="python" >}}

```python
enabled = client.get_boolean_value("my-kill-switch-flag", True, eval_ctx)
if enabled:
    # Feature code here
    pass
```

{{< /programming-lang >}}

{{< programming-lang lang="go" >}}

```go
enabled, _ := client.BooleanValue(ctx, "my-kill-switch-flag", true, evalCtx)
if enabled {
    // Feature code here
}
```

{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

本番環境でフラグを有効にする前に、フラグチェックを追加したアプリケーションをデプロイします。

### ステップ 3: フラグの有効化 {#step-3-enable-the-flag}

ターゲット環境でフラグを有効にします。この段階ではターゲティングルールは不要です。フラグはデフォルトですべての対象に `true` (機能オン) を提供します。

### ステップ 4: キルスイッチの作動 {#step-4-enact-the-kill-switch}

機能を無効にする必要がある場合 (リグレッション発生時やサードパーティ統合によるリクエスト送信を停止する場合など)、`false` を提供するターゲティングルールを追加します: 

1. Datadog でフラグに移動します。
2. 影響を受ける対象に `false` を提供するターゲティングルールを追加します。
3. ルールを保存します。SDK は次回の設定更新時に `false` を提供し、影響を受ける対象について、その機能のコードパスの実行が停止します。

## ベストプラクティス{#best-practices}

- フラグを利用できない場合でも機能が有効なままになるよう、フォールバックに `true` を使用します。接続の問題によって機能が意図せずオフになることを防ぐためです。
- フラグを [**Permanent**] としてマークします。キルスイッチは長期的な使用を想定しているため、[Permanent] としてマークすることで、[stale][2] としてフラグ付けされるのを防ぎます。
- 本番環境でキルスイッチに頼る前に、ステージング環境でテストします。
- インシデント発生時に評価トラッキングを使用して、フラグの状態を確認します。
- キルスイッチを作動させる前に、[Change Tracking][3] を使用して、リグレッションに先立って行われたフラグの変更を特定します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/feature-flags/create
[2]: /ja/feature_flags/concepts/stale_flags/
[3]: /ja/change_tracking/change_types/feature_flags/