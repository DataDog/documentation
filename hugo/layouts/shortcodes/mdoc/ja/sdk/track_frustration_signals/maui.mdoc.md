Mobile RUM SDK は、追加設定なしでフラストレーションシグナルを自動的に検出します。

## エラータップ {% #error-taps %}

ユーザーが要素をタップし、そのアクションの実行中、またはアクション終了後 100 ms 以内に少なくとも 1 つのエラーが発生した場合です。

## [RUM Explorer](RUM エクスプローラー) でのフラストレーションシグナルの検索 {% #search-for-frustration-signals-in-the-rum-explorer %}

フラストレーションシグナルは、[RUM Explorer][1] にアクション属性として表示されます。RUM データを検索してフラストレーションシグナルの傾向を明らかにし、ユーザーが操作中に感じる不便さのパターンを分析します。

まず、検索クエリにファセットを入力します。利用可能な検索フィールドは以下の通りです。

[Frustration Type](フラストレーションタイプ)
: 特定のフラストレーションシグナルを持つアクションを検索します。例えば、エラータップが発生したすべてのアクションを表示するには、検索クエリに `action.frustration.type:error_tap` を追加します。

[Frustration Count](フラストレーション数)
: いずれかのフラストレーションシグナルが発生したセッションとビューを検索します。例えば、少なくとも 1 つのフラストレーションシグナルが発生したセッションやビューを検索するには、検索クエリに `@session.frustration.count:>=1` または `@view.frustration.count:>=1` を追加します。

[1]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
