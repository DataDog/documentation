パイプラインに別のソースを追加するには: 

1. [Sources](ソース) ボックスの下部にある [**Add another source**](別のソースを追加) をクリックします。
1. ドロップダウンメニューからソースを選択し、設定します。

**注**: 

- 1 つのパイプラインにつき、合計 10 個のソースを追加できます。
- 同じタイプのソースを 1 つのパイプラインに複数追加する場合は、[Secrets Management][101] を使用する必要があります。例えば、2 つの異なる HTTP クライアント用に 2 つの HTTP Client ソースを追加する場合、HTTP クライアントのエンドポイント URL にシークレット識別子を使用する必要があります。デフォルトの `SOURCE_HTTP_CLIENT_ENDPOINT_URL` を使用して、2 つの異なる HTTP クライアント URI を保存することはできません。

[101]: /ja/observability_pipelines/configuration/secrets_management/
