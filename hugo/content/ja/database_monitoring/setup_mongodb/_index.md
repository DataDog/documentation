---
description: MongoDB クラスターでの Database Monitoring のセットアップ
disable_sidebar: true
title: MongoDB のセットアップ
---
### サポートされている MongoDB バージョン {#mongodb-versions-supported}

|                       | セルフホスト | MongoDB Atlas |
| --------------------- | ----------- | ------------- |
| MongoDB 4.4           | {{< X >}}   |               |
| MongoDB 5.0           | {{< X >}}   | {{< X >}}     |
| MongoDB 6.0           | {{< X >}}   | {{< X >}}     |
| MongoDB 7.0           | {{< X >}}   | {{< X >}}     |
| MongoDB 8.0           | {{< X >}}   | {{< X >}}     |
| MongoDB 9.0           | {{< X >}}   | {{< X >}}     |

MongoDB 9.0 には Datadog Agent 7.85.0 以降が必要です。

セットアップ手順については、ホスティングタイプを選択してください。

{{< card-grid card_width="300px" >}}
  {{< image-card href="/database_monitoring/setup_mongodb/selfhosted" src="integrations_logos/mongo.png" alt="セルフホスト" title="セルフホスト" >}}
  {{< image-card href="/database_monitoring/setup_mongodb/mongodbatlas" src="integrations_logos/mongodb_atlas.png" alt="MongoDB Atlas" title="MongoDB Atlas" >}}
{{< /card-grid >}}