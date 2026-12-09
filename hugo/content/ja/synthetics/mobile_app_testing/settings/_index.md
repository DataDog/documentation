---
aliases:
- /ja/mobile_testing/settings
- /ja/mobile_app_testing/settings
further_reading:
- link: /synthetics/mobile_app_testing/
  tag: ドキュメント
  text: モバイルテストの作成方法
- link: /continuous_testing/cicd_integrations
  tag: ドキュメント
  text: CI パイプラインでの Synthetic テストの実行
is_beta: true
title: モバイルアプリケーションテスト設定
---
{{< jqmath-vanilla >}}

## 概要 {#overview}

[Synthetic Monitoring & Continuous Testing Settings ページ][1]で、アップロードしたモバイルアプリケーションと並列化設定を管理します。

{{< img src="mobile_app_testing/applications_list_2.png" alt="モバイルアプリケーション設定" style="width:100%;">}}

## アプリケーションの作成 {#create-an-application}

モバイルアプリケーションを追加するには、[{{< ui >}}Mobile Applications List{{< /ui >}}] タブに移動し、[{{< ui >}}\+ Create Application{{< /ui >}}] をクリックします。CI パイプラインから既存のアプリケーションのバージョンを追加するには、[`datadog-ci synthetics upload-application`コマンド][8]を使用します。

{{< tabs >}}
{{% tab "Android" %}}

1. モバイルアプリケーションの OS として [{{< ui >}}Android{{< /ui >}}] を選択します。
2. アプリケーションの構築に使用したフレームワークを選択します。サポートされているフレームワークは、ネイティブ Android フレームワークと React Native です。
3. モバイルアプリケーションに名前を付けます。
4. モバイルアプリケーションに [`env`] タグと追加のタグを追加します。これらのタグを使用して、[Synthetic Monitoring & Continuous Testing ページ][101]でモバイルアプリのテストをフィルタリングできます。
5. 必要に応じて、モバイルアプリケーションの説明を入力します。
6. 1 KiB から 2 GiB の単一のユニバーサル `.apk` ファイルをアップロードします。Android App Bundle (`.aab`) からユニバーサル APK をビルドするには、[bundletool][102]を使用します。

   **注**: 分割 APK はエラーなしでアップロードされますが、分割 APK を使用するテストは、アプリケーションをインストールできないため失敗します。
7. モバイルアプリケーションのバージョン名を入力します。必要に応じて、[{{< ui >}}Mark this version as latest{{< /ui >}}] を選択します。
8. [{{< ui >}}Create Application{{< /ui >}}] をクリックします。

[101]: https://app.datadoghq.com/synthetics/tests
[102]: https://developer.android.com/tools/bundletool

{{< img src="mobile_app_testing/settings/mobile_app_settings_android.png" alt="Android と Native (デフォルト) を選択したモバイルアプリテストの作成" height="400px" >}}

{{% /tab %}}
{{% tab "iOS" %}}

1. モバイルアプリケーションの OS として [{{< ui >}}iOS{{< /ui >}}] を選択します。
2. アプリケーションの構築に使用したフレームワークを選択します。サポートされているフレームワークは、ネイティブ iOS フレームワークと React Native です。
3. モバイルアプリケーションに名前を付けます。
4. モバイルアプリケーションに [`env`] タグと追加のタグを追加します。これらのタグを使用して、[Synthetic Monitoring & Continuous Testing ページ][101]でモバイルアプリのテストをフィルタリングできます。
5. 必要に応じて、モバイルアプリケーションの説明を入力します。
6. 1 KiB から 2 GiB の `.ipa` ファイルをアップロードします。ファイルは Ad Hoc ビルドまたは Development ビルドである必要があります。
7. モバイルアプリケーションのバージョン名を入力します。必要に応じて、[{{< ui >}}Mark this version as latest{{< /ui >}}] を選択します。
8. [{{< ui >}}Create Application{{< /ui >}}] をクリックします。

[101]: https://app.datadoghq.com/synthetics/tests

{{< img src="mobile_app_testing/settings/mobile_app_settings_ios.png" alt="iOS と Native (デフォルト) を選択したモバイルアプリテストの作成" height="400px" >}}

{{% /tab %}}
{{< /tabs >}}

モバイルアプリケーションを編集または削除するには、{{< ui >}}Mobile Applications List{{< /ui >}}でモバイルアプリケーションにカーソルを合わせ、それぞれのアイコンをクリックします。

<div class="alert alert-info">
  <strong>注</strong>: 2025-07 時点で、React Native アプリケーションはモバイルアプリケーションテストで正式にサポートされています。正式サポート前にアップロードされた React Native アプリケーションに対して操作は不要で、テストはこれまでどおり実行されます。モバイルアプリケーションテストは、Flutter アプリケーションを完全にはサポートしていません。
</div>

## アプリケーションバージョンの管理{#manage-application-versions}

{{< ui >}}Mobile Applications List{{< /ui >}}でモバイルアプリケーションをクリックすると、そのアプリケーションの既存のバージョンが表示されます。バージョンにカーソルを合わせ、[{{< ui >}}\+{{< /ui >}}] アイコンをクリックして、選択したモバイルアプリケーションのバージョンで[モバイルアプリテストを作成][6]します。

モバイルアプリケーションのバージョンを編集または削除するには、モバイルアプリケーション内のバージョンにカーソルを合わせ、該当するアイコンをクリックします。

### バージョンの追加 {#add-a-version}

既存のモバイルアプリケーションのバージョンを追加するには: 

1. {{< ui >}}Mobile Applications List{{< /ui >}}内のモバイルアプリケーションにある [{{< ui >}}\+{{< /ui >}}] アイコンにカーソルを合わせ、[{{< ui >}}Add new version{{< /ui >}}] をクリックします。
2. ユニバーサル `.apk`、または Ad Hoc や Development 配布用にビルドされた `.ipa` ファイルをアップロードします。ファイルサイズは 1 KiB から 2 GiB の間である必要があります。Android App Bundle (`.aab`) からユニバーサル APK をビルドするには、[bundletool][4]を使用します。
3. バージョン名を入力します。
4. 必要に応じて、[{{< ui >}}Mark this version as latest{{< /ui >}}] を選択します。
5. [{{< ui >}}Add Version{{< /ui >}}] をクリックします。

{{< img src="mobile_app_testing/add_new_version.png" alt="モバイルアプリケーションの新しいバージョンの追加" style="width:50%;">}}

## 並列化のカスタマイズ {#customize-your-parallelization}

Synthetic テストの並列化に関する詳細については、[Continuous Testing Settings][7]を参照します。



## 権限{#permissions}

デフォルトでは、Datadog Admin ロールおよび Datadog Standard ロールを持つユーザーのみが、Synthetic Monitoring の {{< ui >}}Applications List{{< /ui >}} ページにアクセスできます。{{< ui >}}Applications List{{< /ui >}} ページへのアクセス権を取得するには、ユーザーをこれら 2 つの[デフォルトロール][2]のいずれかにアップグレードします。

[カスタムロール機能][3]を使用している場合は、`synthetics_read` および `synthetics_write` 権限を含むカスタムロールにユーザーを追加します。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/synthetics/settings/
[2]: /ja/account_management/rbac/#datadog-default-roles
[3]: /ja/account_management/rbac/#custom-roles
[4]: https://developer.android.com/tools/bundletool
[5]: https://app.datadoghq.com/synthetics/settings/mobile-applications
[6]: /ja/mobile_app_testing/mobile_app_tests/
[7]: /ja/continuous_testing/settings/
[8]: /ja/continuous_testing/cicd_integrations/configuration/#upload-application-command