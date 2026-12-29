---
title: Node.js アプリおよび API 保護のトラブルシューティング
---
## 一般的な問題 {#common-issues}

### セキュリティシグナルが表示されない {#no-security-signals-appearing}

Node.js アプリケーションの [Trace and Signals Explorer][1] に AAP の脅威情報が表示されない場合は、次の手順で問題を調査します:

1. Agent のバージョン確認: 
   - Datadog Agent v7.41.1 以降を実行していることを確認します。
   - Agent のステータス確認: `datadog-agent status`。

2. Node.js トレーサーのバージョン確認: 
   - Node.js トレーサー v4.30.0 以降を使用していることを確認します。
   - トレーサーの読み込み確認: `node -e "console.log(require('dd-trace/package.json').version)"`。

3. 環境変数の確認: 
   - `DD_APPSEC_ENABLED=true` が設定されていることを確認します。
   - `DD_SERVICE` と `DD_ENV` が適切に設定されていることを確認します。
   - APM 機能を使用している場合は、`DD_APM_ENABLED=true` を確認します。

4. トレーサーの初期化確認: 
   - アプリケーションの起動時に `dd-trace/init` が読み込まれていることを確認します。
   - アプリケーションコードより前にトレーサーが適切に読み込まれていることを確認します。

### アプリケーションが起動しない{#application-fails-to-start}

1. Node.js バージョンの互換性確認: 
   - サポートされている Node.js バージョンを使用していることを確認します([互換性要件][2]を参照)。
   - Node.js のバージョンを確認します: `node --version`。

2. dd-trace のインストール確認: 
   - `dd-trace` が正しくインストールされていることを確認します: `npm list dd-trace`。
   - 必要に応じて再インストールします: `npm install dd-trace`。

3. モジュールの読み込みエラー: 
   - 他の SDK との競合がないか確認します。
   - 他のモジュールより前にトレーサーが読み込まれていることを確認します。

### パフォーマンスへの影響{#performance-impact}

1. 高いレイテンシー: 
   - Agent のリソース使用量を確認します。
   - Agent と Datadog 間のネットワーク接続を確認します。
   - サンプリングレートの調整を検討します。
   - [パフォーマンスに関する考慮事項][3]を確認します。

2. 高いメモリ使用量:
   - Node.js プロセスのメモリ使用量を監視します。
   - アプリケーションにメモリリークがないか確認します。
   - トレーサー設定の調整を検討します。

### 設定の問題{#configuration-issues}

1. 環境変数が認識されない場合: 
   - アプリケーションを起動する前に、環境変数が設定されていることを確認します。
   - 環境変数名に誤字がないか確認します。
   - トレーサーが正しい設定で初期化されていることを確認します。

2. トレーサーの初期化に関する問題:
   - アプリケーションの最初の行が `require('dd-trace/init')` であることを確認します。
   - トレーサー設定に構文エラーがないか確認します。
   - トレーサーが正しくインポートされていることを確認します。

### NestJS で Exploit Prevention がブロックしたリクエストに 500 エラーが返される {#exploit-prevention-blocks-return-a-500-error-on-nestjs}

**症状:**  NestJS アプリケーションでは、Exploit Prevention がブロックしたリクエストにブロックページではなく 500 エラーが返され、トレースにはそのリクエストがブロックされたことが表示されません。

**原因:**  NestJS は、トレーサーがレスポンスをブロックページに置き換える前に、独自の例外処理レイヤーからエラーレスポンスを返します。

**解決策:**  Datadog のブロックエラーを再スローするグローバル例外フィルターを登録し、トレーサーがブロックページを送信できるようにします。これには、dd-trace-js 5.138.0 以降または 6.27.0 以降が必要です。

```typescript
import { ArgumentsHost, Catch } from '@nestjs/common'
import { BaseExceptionFilter } from '@nestjs/core'

// typeorm keeps the original error in driverError, sequelize in parent and original
function isDatadogBlockError (err: any): boolean {
  const errors = [err]
  for (let i = 0; i < errors.length && i < 10; i++) {
    const e = errors[i]
    if (!e) continue
    if (e.name === 'DatadogRaspAbortError') return true
    errors.push(e.cause, e.driverError, e.parent, e.original)
  }
  return false
}

@Catch()
export class RethrowDatadogBlockFilter extends BaseExceptionFilter {
  catch (exception: unknown, host: ArgumentsHost) {
    if (isDatadogBlockError(exception)) throw exception // the tracer answers with the block page
    super.catch(exception, host)
  }
}
```

アプリケーション全体に適用されるよう、ルートモジュールにフィルターを登録します: 

```typescript
import { Module } from '@nestjs/common'
import { APP_FILTER } from '@nestjs/core'
import { RethrowDatadogBlockFilter } from './rethrow-datadog-block.filter'

@Module({
  providers: [{ provide: APP_FILTER, useClass: RethrowDatadogBlockFilter }],
})
export class AppModule {}
```

アプリケーションにすでにキャッチオール例外フィルターがある場合は、代わりにそのフィルターの先頭に `isDatadogBlockError` のチェックを追加します。その他のエラーは、通常のレスポンスを維持します。

### まだ問題が解決しませんか？{#still-having-issues}

まだ問題が発生している場合:
1. [アプリケーションセキュリティ監視のトラブルシューティングガイド][1]を確認します。
2. [Node.js トレーサーのドキュメント][4]を確認します。
3. デバッグログを有効にします: `DD_TRACE_DEBUG=true`。
4. [Datadog サポート][5]にお問い合わせください。

[1]: /ja/security/application_security/troubleshooting
[2]: /ja/security/application_security/setup/compatibility/nodejs
[3]: /ja/tracing/trace_collection/compatibility/nodejs/#performance
[4]: /ja/tracing/trace_collection/compatibility/nodejs/
[5]: /ja/help