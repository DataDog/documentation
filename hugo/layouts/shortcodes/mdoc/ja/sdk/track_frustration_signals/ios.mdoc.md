iOS SDK は、追跡されたアクションからフラストレーションシグナルを検出します。これらを収集するには、`uiKitActionsPredicate`、`swiftUIActionsPredicate`、または手動アクションでアクションの追跡を有効にし、`trackFrustrations` を有効のままにします(デフォルトでは `true` です)。macOS では、`macOSActionsPredicate` または手動アクションでアクションの追跡を有効にします。

## エラータップ{% #error-taps %}

ユーザーが要素をタップし、アクションの実行中、またはアクション終了後 100 ms 以内に少なくとも 1 つのエラーが発生した場合です。

**注**: macOS では、SDK は代わりにエラークリックを検出します: 同じ条件で `click` アクションの後にエラーが発生した場合のことです。`action.frustration.type:error_click` を使用して検索します。`tap` タイプの手動アクションは、macOS ではフラストレーションシグナルを生成しません。

## RUM Explorer でフラストレーションシグナルを検索する{% #search-for-frustration-signals-in-the-rum-explorer %}

フラストレーションシグナルは、[RUM Explorer][1] にアクション属性として表示されます。RUM データを検索して、フラストレーションシグナルの傾向を把握し、ユーザーが操作に支障を感じるパターンを分析します。

検索クエリにファセットを入力して開始します。利用可能な検索フィールドは次のとおりです。

[Frustration Type](フラストレーションタイプ)
: 特定のフラストレーションシグナルを持つアクションを検索します。たとえば、エラータップが発生したすべてのアクションを表示するには、検索クエリに `action.frustration.type:error_tap` を追加します。

[Frustration Count](フラストレーションカウント)
: フラストレーションシグナルが発生したセッションとビューを検索します。たとえば、少なくとも 1 つのフラストレーションシグナルが発生したセッションまたはビューを検索するには、検索クエリに `@session.frustration.count:>=1` または `@view.frustration.count:>=1` を追加します。

[1]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
