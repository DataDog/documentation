---
aliases:
- /ja/integrations/guide/storage-monitoring-setup
further_reading:
- link: https://www.datadoghq.com/blog/datadog-storage-monitoring/
  tag: ブログ
  text: Storage Monitoring による大規模なクラウドストレージの最適化とトラブルシューティング
- link: https://www.datadoghq.com/blog/storage-monitoring-recommendations/
  tag: ブログ
  text: Datadog Storage Monitoring によるクラウドストレージコストの削減と運用効率の向上
private: true
title: Storage Management
---
## 概要 {#overview}

Amazon S3、Google Cloud Storage、Azure Blob Storage 向けの Storage Management は、プレフィックス単位の詳細な分析を提供し、ストレージがどのように使用されているかを正確に把握するのに役立ちます。Storage Management を使用すると、次のことができます。
- **バケット内のコスト発生源の特定**: ストレージコストをプレフィックス単位に分解することで、どのワークロード、チーム、環境がコストの増加につながっているかを把握できます。
- **コールドデータの特定**: アクセス頻度の低いプレフィックスを持つバケットを見つけ、コールドデータを低コストの階層に移動します。
- **データに基づく保持ルールとライフサイクルルールの調整**: 読み取り/書き込みメトリクスと経過時間メトリクスにより、オブジェクトが最後にいつ使用されたかがわかるため、未使用のプレフィックスを Glacier、Intelligent-Tiering、その他の低コストクラスに移行できます。
- **データの鮮度の監視**: 経過時間メトリクスにより、各プレフィックスが最後に更新されてからどのくらい経ったかがわかるため、バックアップやその他の時間的制約のあるデータが適切なタイミングでプレフィックスに格納されているかを確認できます。

Datadog で Storage Management にアクセスするには、[**Infrastructure**](インフラストラクチャー) > [**Storage Management**][1] に移動します。

以下のガイドを使用して、クラウドストレージサービス向けの Storage Management を Datadog で設定します。

{{< card-grid card_width="225px" >}}
  {{< image-card href="/infrastructure/storage_management/amazon_s3" src="integrations_logos/amazon_s3.png" alt="Amazon S3" >}}
  {{< image-card href="/infrastructure/storage_management/google_cloud_storage" src="integrations_logos/google_cloud_storage.png" alt="Google Cloud Storage" >}}
  {{< image-card href="/infrastructure/storage_management/azure_blob_storage" src="integrations_logos/azure_blob_storage.png" alt="Azure Blob Storage" >}}
{{< /card-grid >}}

[1]: https://app.datadoghq.com/storage-management