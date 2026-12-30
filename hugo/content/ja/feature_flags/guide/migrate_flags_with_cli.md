---
description: Datadog Flag Migration CLI を使用して、他のプロバイダーから Datadog Feature Flags にフィーチャーフラグを移行する方法を学びます。
further_reading:
- link: /feature_flags/
  tag: ドキュメント
  text: Feature Flags の概要
- link: /feature_flags/guide/migrate_from_launchdarkly
  tag: ガイド
  text: LaunchDarkly からフィーチャーフラグを移行する
title: Flag Migration CLI を使用してフラグを移行する
---
## 概要{#overview}

[Datadog Flag Migration CLI][1] は、他のプロバイダーから [Datadog Feature Flags][2] にフィーチャーフラグを移行するのに役立つコマンドラインツールです。CLI はソースプロバイダーからフラグ定義を読み取り、可能な限りターゲティングルール、バリエーション、ロールアウト構成を保持しながら、Datadog で再作成します。

<div class="alert alert-info">Eppo からフラグを移行する場合、Eppo 互換のバケット処理が保持されます。フラグの評価を Datadog に切り替えた後も、既存のサブジェクトは同じバリアントを受け取り続けます。</div>

## 前提条件{#prerequisites}

CLI を実行する前に、Datadog 組織が設定されていることを確認してください。

- **ユーザーと Teams**: Datadog 組織には、フラグの管理に必要なユーザーと Teams がプロビジョニングされている必要があります。CLI はユーザーや Teams を作成しません。
- **Feature Flag 環境**: 移行先となる [フィーチャーフラグ環境][3] は、CLI を実行する前に作成しておく必要があります。CLI は環境を作成しません。

移行の仕組みとサポートされているプロバイダーの詳細については、[GitHub リポジトリ][1] を参照してください。

## CLI を実行する {#run-the-cli}

`npx` を使用して移行を実行します:

```bash
npx @datadog/dd-flag-migration migrate
```

完全な構成オプション、サポートされているソースプロバイダー、認証設定、トラブルシューティングについては、[`dd-flag-migration` GitHub の README][1] を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-flag-migration
[2]: /ja/feature_flags/
[3]: /ja/feature_flags/concepts/environments/