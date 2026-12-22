---
aliases:
- /ja/developers/faq/query-data-to-a-text-file-step-by-step
- /ja/developers/guide/query-data-to-a-text-file-step-by-step/
title: データをクエリしてテキストファイルに出力する手順
---
この記事では、Datadog API を最大限に活用するための環境設定方法に加え、[Datadog の公開 API][1] を使用してイベント、メトリクス、モニターを取得してローカルファイルに保存したり、送信したりする方法を説明します。

前提条件: Python と `pip` がローカルホストにインストールされていること。Windows ユーザーは [Windows への Python 2 のインストール][2]を参照します。

1. ターミナルを開きます。
2. ディレクトリを確認します。macOS では `pwd`、Windows では `dir` です。
3. 新しいフォルダーを作成します: `mkdir <NAME_OF_THE_FOLDER>`。
4. フォルダーに移動します: `cd <NAME_OF_THE_FOLDER>`。
5. スクリプト [api_query_data.py][3] をステップ 3 で作成したフォルダーにダウンロードし、編集します:
   1. `<YOUR_DD_API_KEY>` と `<YOUR_DD_APP_KEY>` を、自分の [Datadog API キーおよびアプリキー][4] に置き換えます。
   1. `system.cpu.idle` を取得したいメトリクスに置き換えます。メトリクスの一覧は、[Datadog Metrics Catalog][5](Datadog メトリクスカタログ)に表示されます。
   1. 必要に応じて、`*` をデータの絞り込みに使用するホストに置き換えます。ホストの一覧は、[Datadog Infrastructure List][6](Datadog インフラストラクチャリスト)に表示されます。
   1. 必要に応じて、データを収集する期間を変更します。現在の設定は 3600 秒 (1 時間) です。**注**: 過度に実行すると、[Datadog API の制限][7]に達する可能性があります。
   1. ファイルを保存し、その場所を確認します。

上記が完了したら:

1. Python パッケージをインストールするための仮想環境を作成することをお勧めします。仮想環境マネージャーの 1 つに [virtualenv][8] があります。
2. 先ほど作成したディレクトリで、`virtualenv venv` を実行して新しい仮想環境を作成します。
3. `source venv/bin/activate` (Mac/Linux) または `> \path\to\env\Scripts\activate` (Windows) を実行して、環境を有効化します。
4. `pip install datadog` を実行して、[Datadog API パッケージ][9]をインストールします。これにより、Python ファイルが Datadog API とやり取りできるようになります。
5. ターミナルで、スクリプト `python api_query_data.py` を実行します。

成功すると、データがターミナルに表示され、フォルダー内に `out.txt` という名前のファイルが作成されます。

その他の例については、[Datadog API ドキュメント][1]を参照します。

[1]: /ja/api/
[2]: http://docs.python-guide.org/en/latest/starting/install/win
[3]: /ja/resources/python/api_query_data.py
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: https://app.datadoghq.com/metric/catalog
[6]: https://app.datadoghq.com/infrastructure
[7]: /ja/api/latest/rate-limits/
[8]: https://virtualenv.pypa.io/en/stable
[9]: https://pypi.org/project/datadog