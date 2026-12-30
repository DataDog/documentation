---
description: Slack で一時的なコードチャンネルを作成して作業し、Bits Code に指示を出し、コードの差分を確認してプルリクエスト (PR)
  を作成する方法を説明します。
further_reading:
- link: /bits_ai/bits_code/
  tag: ドキュメント
  text: Bits Code
- link: /bits_ai/bits_chat/usage/#slack
  tag: ドキュメント
  text: Slack での Bits Chat
- link: /integrations/slack/
  tag: ドキュメント
  text: Slack 連携
- link: https://slack.com/features/code-channels
  tag: Slack ドキュメント
  text: コードチャンネル
title: Slack の Bits Code コードチャンネル
---
## 概要 {#overview}

コードチャンネルは、特定のタスクについてコーディングエージェントと作業するための、専用の一時的な Slack チャンネルです。Slack で [Bits Chat][1] にコードの変更を依頼すると、[Bits Code][3] がそのタスクのコードチャンネルを作成します。あなたとチームメンバーは、元の会話を乱すことなく、そのチャンネルで作業の進捗確認、指示出し、結果のレビューを行うことができます。

{{< img src="bits_ai/dev_agent/slack_code_channels/code_channel.png" alt="Slack のコードチャンネルに、Bits Code との会話と提案されたコード変更の差分表示が並んで表示されています" style="width:100%;" >}}

コードチャンネルの詳細については、[Slack ドキュメント][6] を参照してください。

## コードチャンネルの作成 {#create-a-code-channel}

[Bits Code のセットアップとコードチャンネルの有効化][4] を行った後、Slack で `@Datadog` にメンションして、行いたいコード変更を説明すると、コードチャンネルを作成できます。Bits Chat がそのリクエストにコード変更が必要だと判断した場合、タスクを Bits Code に引き継ぎ、Bits Code がコードチャンネルを作成します。Bits は、最初にリクエストを受けた場所に、新しいコードチャンネルへのリンクを投稿します。

{{< img src="bits_ai/dev_agent/slack_code_channels/code_channel_creation.png" alt="@Datadog にメンションする Slack メッセージと、その結果作成されたコードチャンネルを示すカード" style="width:100%;" >}}

Bits Code は、最初のリクエストに基づいてコードチャンネルに自動的に名前を付けます。Slack サイドバーの専用の [{{< ui >}}Code channels{{< /ui >}}] セクションで、コードチャンネルを見つけることができます。

### 権限とアクセス権 {#permissions-and-access}

`@Datadog` を呼び出したユーザーのみが、新しいコードチャンネルに自動的に追加されます。コードチャンネルは、作成元のチャンネルの公開範囲を引き継ぎます (つまり、公開チャンネルで `@Datadog` にメンションした場合、作成されるコードチャンネルも公開されます)。

<div class="alert alert-warning">Bits Code は、呼び出しを行い <code>@Datadog</code> チャンネルを作成したユーザーの権限で、ソースコードリポジトリにアクセスできます。チャンネル内の全ユーザーのすべての Datadog テレメトリ (<a href="/account_management/rbac/data_access/">Data Access Control</a> の制限が適用されます) にアクセスできます。Bits Code は、このリポジトリデータとテレメトリをコードチャンネルに取り込む場合があります。コードチャンネルの作成者には、コードチャンネルを閲覧できるすべてのユーザーにその内容を閲覧する権限があり、コードチャンネルに参加できるすべてのユーザーに Bits Code に指示を出す権限があることを確認する責任があります。</div>

エージェントに指示を出すユーザーは全員、Slack に接続された Datadog アカウントを持っている必要があります。(コードチャンネルに投稿しても、接続された Datadog アカウントがない場合、Bits はそのメッセージを無視します。)

## コードチャンネルでの作業 {#work-in-a-code-channel}

他の Slack チャンネルで Bits Chat からの応答が必要な場合は、毎回 `@` にメンションする必要があります。コードチャンネルの動作は異なり、Bits Code は投稿されたすべてのメッセージを受け取ります。エージェントに引き続き指示を出すために、再度 `@Datadog` にメンションする必要はありません。

Bits Code が作業している間、コードチャンネルには以下が表示されます。

- 提案されたコード変更の差分ビュー
- タスクに関連する場合は Datadog のグラフウィジェット
- 変更からプルリクエストを作成するための [{{< ui >}}Create PR{{< /ui >}}] ボタン

Bits Code がコードの差分を生成した後、コードチャンネル内で特定の行に直接コメントできます。

{{< img src="bits_ai/dev_agent/slack_code_channels/commenting_on_code.png" alt="特定のコード行に対する質問の下書き" style="width:100%;" >}}

各コードチャンネルでの作業は、Datadog の [Bits Code セッション][2] にも反映されます。表示するには、コードチャンネルの右下隅にある [{{< ui >}}</> Code session{{< /ui >}}] をクリックします。

コードチャンネルでの作業方法の詳細については、[Slack ドキュメント][6] を参照してください。

### コードチャンネルにおける自動プッシュの仕組み {#how-auto-push-works-in-code-channels}

[自動プッシュ設定][7] が {{< ui >}}Always allow auto-push{{< /ui >}} に設定されている場合、Bits Code は人がボタンをクリックしなくても、自律的に変更をプッシュできます。自律的にプッシュする場合、Bits はコードチャンネル作成者のソースコード管理サービス上の ID を使用して、コミットとプルリクエストを作成します。

Bits Code がコードチャンネルから自律的にコードをプッシュできるのは、チャンネル作成者と、チャンネルでメッセージを送信したすべてのユーザーが、以下の権限を持つソース管理アカウントを Datadog にリンクしている場合のみです。

- チャンネル内のプルリクエストに関連するすべてのリポジトリ、および変更を受け取るすべてのリポジトリへの書き込みアクセス権
- チャンネルに接続されている他のすべてのリポジトリへの読み取りアクセス権

(これらの権限は、チャンネルに参加していてもメッセージを送信していないユーザーについては確認されません。)

コードチャンネルでメッセージを送信したユーザーの中に必要なリポジトリ権限を持たないユーザーがいる場合、または Bits がその権限を確認できない場合、Bits は変更を自律的にプッシュしません。この場合、必要な権限を持つユーザーは引き続き [{{< ui >}}Create PR{{< /ui >}}] または [{{< ui >}}Update PR{{< /ui >}}] をクリックできます。これらのボタンは、コードチャンネルに接続されたすべてのリポジトリについて、クリックしたユーザー 1 人の権限のみを確認します。[{{< ui >}}Create PR{{< /ui >}}] をクリックしたユーザーが、作成されたプルリクエストまたはマージリクエストの作成者となります。

## 制限事項 {#limitations}

全体的な [Bits Code の制限事項][5] もコードチャンネルに適用されます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_chat/usage/#slack
[2]: /ja/bits_ai/bits_code/#sessions
[3]: https://app.datadoghq.com/code
[4]: /ja/bits_ai/bits_code/setup/
[5]: /ja/bits_ai/bits_code/#limitations
[6]: https://slack.com/help/articles/54310833022355-Build-with-AI-as-a-team-using-Slack-Code
[7]: /ja/bits_ai/bits_code/setup/#enable-auto-push