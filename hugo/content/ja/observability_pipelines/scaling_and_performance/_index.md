---
description: ホスト上で複数のパイプラインを実行する方法、バッファリングとバックプレッシャー、Observability Pipelines Worker
  のスケーリングに関するベストプラクティスなど、各トピックのドキュメントへのリンクを探します。
disable_toc: false
title: スケーリングとパフォーマンス
---
さまざまなユースケースに対応するために Observability Pipelines アーキテクチャをスケーリングする際は: 

- 異なるソースからデータを送信するためにホスト上で複数のパイプラインを実行する場合は、[ホスト上で複数のパイプラインを実行する][1]の手順に従います。
- Observability Pipelines は、システムがイベントの受信直後に処理できない場合に備え、バックプレッシャーのシグナルとバッファリングを使用します。詳細については、[バッファリングとバックプレッシャー][2]を参照します。
- Kubernetes 上でディスクバッファを使用して Worker を実行する場合は、[Kubernetes での永続ディスクバッファの構成][4]を参照し、永続ボリュームのサイズを設定し、グレースフルシャットダウンを構成し、Worker のスケールダウン時にバッファリングされたイベントを処理します。
- Observability Pipelines Worker をスケーリングする場合、各 Worker は独立して動作します。推奨されるアグリゲーターアーキテクチャについては、[パイプラインのスケーリングに関するベストプラクティス][3]を参照します。

[1]: /ja/observability_pipelines/configuration/install_the_worker/run_multiple_pipelines_on_a_host/
[2]: /ja/observability_pipelines/scaling_and_performance/buffering_and_backpressure/
[3]: /ja/observability_pipelines/scaling_and_performance/best_practices_for_scaling_observability_pipelines/
[4]: /ja/observability_pipelines/guide/configure_durable_disk_buffers_on_kubernetes/