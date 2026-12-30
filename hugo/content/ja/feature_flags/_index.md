---
description: Datadog の機能フラグについて学習します。
further_reading:
- link: https://www.datadoghq.com/blog/experiments
  tag: ブログ
  text: Datadog Experiments を使用してすべての製品変更がビジネスに与える影響を測定する
- link: https://www.datadoghq.com/blog/guardrail-metrics
  tag: ブログ
  text: ガードレールメトリクスを活用してリリースの過剰なモニタリングを避ける
- link: /getting_started/feature_flags/
  tag: ドキュメント
  text: Feature Flags の概要
- link: /feature_flags/use_cases/
  tag: ドキュメント
  text: Feature Flags のユースケース
- link: /feature_flags/concepts/
  tag: ドキュメント
  text: Feature Flags の主要な概念
- link: /feature_flags/client/
  tag: ドキュメント
  text: クライアントサイドアプリケーション向け Feature Flags のセットアップ
- link: /feature_flags/server/
  tag: ドキュメント
  text: サーバーサイドアプリケーション向け Feature Flags のセットアップ
- link: /feature_flags/implementation_patterns/
  tag: ドキュメント
  text: Feature Flags の実装パターンを確認する
- link: /feature_flags/guide/migrate_from_launchdarkly
  tag: ガイド
  text: LaunchDarkly から Feature Flags を移行する
- link: /feature_flags/guide/migrate_from_statsig
  tag: ガイド
  text: Statsig から Feature Flags を移行する
- link: /feature_flags/guide/headless_cms
  tag: ガイド
  text: Feature Flags と Headless CMS を統合する
title: Feature Flags
---
## 概要 {#overview}

Datadog Feature Flags は、Datadog のフラグ管理製品です。Datadog でフラグを作成し、フラグ構成を Datadog Feature Flags SDK に配信し、Datadog または OpenFeature API を通じてアプリケーション内のバリアントを評価します。

Datadog Feature Flags は、機能フラグ API のオープンソースでベンダーニュートラルな仕様である [OpenFeature 標準](https://openfeature.dev/docs/reference/intro/)上に構築されています。プロバイダー、評価コンテキスト、フックなどの OpenFeature の概念について初めて学ぶ場合は、[OpenFeature の概念に関するドキュメント](https://openfeature.dev/docs/category/concepts)を参照してください。

機能フラグを使用すると、大規模なコードデプロイを必要とせずに、機能のオン/オフの切り替え、A/B/n テストの実施、新機能の段階的なロールアウト、ユーザーエクスペリエンスのパーソナライズが可能になります。機能フラグを使用することで、チームは動的な変更を行い、迅速に反復し、強化されたユーザーエクスペリエンスを提供できるようになります。

フラグが LaunchDarkly、Split、ConfigCat、またはその他のプロバイダーによって管理されており、Datadog で RUM 内の評価済みバリアントを記録するだけの場合は、代わりに [RUM Feature Flag Tracking](/real_user_monitoring/enrich_rum_data/track_feature_flags/) を参照してください。

フラグがブラウザ、モバイルアプリ、またはゲームクライアントで評価される場合は、クライアントサイド SDK を使用します。フラグがバックエンドサービスで評価される場合は、サーバーサイド SDK を使用します。サポートされているサーバー SDK バージョンは、デフォルトで Datadog から直接、または明示的に選択された場合は Agent Remote Configuration を通じて構成を受け取ります。[サーバー SDK 構成ソース][1]を参照してください。

### 認証情報の概要 {#credentials-at-a-glance}

| 認証情報 | 使用先 | 設定先 | 機密情報かどうか|
| --- | --- | --- | --- |
| クライアントトークン | ブラウザ、モバイル、ゲーム SDK | クライアントアプリケーション構成 | No — 公開クライアントコードに含めても安全 |
| アプリケーション ID | ブラウザおよび RUM を基盤とするクライアント SDK | クライアントアプリケーション構成 | No — 公開識別子 |
| API キー | サーバー SDK および Datadog Agent | エージェントレス配信用のアプリケーション構成、Remote Configuration 用の Agent 構成 | Yes — サーバーサイドでのみ保持 |

API キーをブラウザ、モバイル、またはゲームアプリケーションに入れないでください。

### 評価コンテキストとテレメトリ {#evaluation-context-and-telemetry}

評価コンテキスト属性は、Datadog がターゲティングルールやロールアウトのバケット化に使用する、フラットな文字列、数値、およびブール値です。パーセンテージによるロールアウトが一貫したものになるよう、ユーザー ID、セッション ID、デバイス ID など、安定した `targetingKey` を設定します。

Feature Flags テレメトリには、SDK や構成に応じて、エクスポージャーイベント、フラグ評価メトリクス、およびオプションの RUM 相関が含まれます。

## 機能フラグイベントの自動化 {#automate-feature-flag-events}

[Feature Flags の自動化][2]を使用して、フラグが作成される際、有効化される際、無効化される際、アーカイブされる際、ロールアウト時、承認時、またはターゲティングルールの変更時にワークフローを実行します。例えば、ロールアウトが一時停止したときやフラグが無効になった際に通知を送信します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/feature_flags/concepts/configuration_sources/
[2]: /ja/feature_flags/concepts/workflow_automation/