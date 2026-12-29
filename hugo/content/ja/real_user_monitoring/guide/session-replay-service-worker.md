---
aliases:
- /ja/real_user_monitoring/faq/session_replay_service_worker/
description: Session Replay の最適なパフォーマンスとデータセキュリティを確保するために、サードパーティのサービスワーカー権限を設定します。
further_reading:
- link: /session_replay/
  tag: ドキュメント
  text: Session Replay について学ぶ
title: Session Replay のサードパーティサービスワーカーの許可
---
## 概要 {#overview}

Session Replay は、プライバシーを保護し、データの安全性を保証しながら最高の体験を提供するために、別のドメインのサービスワーカー `session-replay-datadoghq.com` を使用します。

ブラウザ設定でサードパーティ Cookie をブロックしている場合、またはブラウザがデフォルトでブロックしている場合、サービスワーカーが正しく登録されません。

### 例外の許可 {#allow-an-exception}

Datadog では、Session Replay のサービスワーカーが適切に機能するように、サードパーティ Cookie のブロック設定に例外を追加することを推奨しています。

Google Chrome を使用している場合は、以下の手順に従います。この例外設定のワークフローは、Firefox や Brave、Edge を含むその他のデスクトップブラウザにも適用されます。

1. Web ブラウザで、ページ URL の左側にある {{< ui >}}Lock{{< /ui >}} アイコンをクリックします。
2. {{< ui >}}Cookies{{< /ui >}} をクリックします。ポップアップモーダルが表示されます。

   {{< img src="real_user_monitoring/session_replay/allow-3p-serviceworker-1.png" alt="Session Replay のサードパーティサービスワーカーの許可" >}}

3. {{< ui >}}Blocked{{< /ui >}} タブに移動し、ページのリストから `session-replay-datadoghq.com` を選択します。
4. {{< ui >}}Allow{{< /ui >}} と {{< ui >}}Done{{< /ui >}} をクリックします。

   {{< img src="real_user_monitoring/session_replay/allow-3p-serviceworker-2.png" alt="Session Replay のサードパーティサービスワーカーの許可" >}}

Cookie 設定を更新したら、ページを再読み込みします。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}