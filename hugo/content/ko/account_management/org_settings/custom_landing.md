---
description: 대시보드, Datadog App 또는 다른 페이지를 조직의 랜딩 페이지로 설정하여 사용자가 Datadog에 로그인할 때 가장
  먼저 보게 되는 정보와 첫인상을 제어하세요.
title: 사용자 지정 조직 랜딩 페이지
---
## 개요 {#overview}

Datadog 조직 랜딩 페이지는 사용자가 Datadog에 로그인하거나 Datadog 루트 페이지로 이동할 때 가장 먼저 보게 되는 페이지입니다. Datadog은 조직의 기본 랜딩 페이지를 설정합니다. APM을 사용하는 경우 Datadog은 APM 루트를 랜딩 페이지로 설정합니다. APM을 사용하지 않는 경우 대시보드 목록이 기본 랜딩 페이지가 됩니다.

기본 페이지 대신 Datadog에서는 관리자가 대시보드, Datadog App 또는 다른 적격 페이지를 조직의 랜딩 페이지로 설정할 수 있습니다.

Datadog Admin Role 또는 Org Management(`org_management`) 권한이 있는 사용자만 조직의 맞춤형 랜딩 페이지를 설정할 수 있습니다. 맞춤형 랜딩 페이지는 무료 체험 기간 동안 사용할 수 없습니다.

개별 사용자도 자신의 계정에만 적용되는 개인 랜딩 페이지를 설정할 수 있습니다. 개인 랜딩 페이지는 조직 랜딩 페이지보다 우선합니다.

## 조직 전체 맞춤형 랜딩 페이지 설정 {#set-an-org-wide-custom-landing-page}

맞춤형 랜딩 페이지를 설정하려면 다음 단계를 따릅니다.

1. [Organization settings][1]으로 이동합니다.
2. 왼쪽 탭에서 [**Preferences**][2]를 선택합니다.
3. Datadog Homepage 섹션에서 사용 가능한 옵션 중 하나를 선택하거나 Product Page 카드에서 특정 제품 페이지를 선택합니다.
4. {{< ui >}}Save{{< /ui >}} 버튼을 클릭합니다.

기본 랜딩 페이지로 복원하려면 {{< ui >}}Datadog Default{{< /ui >}}을 선택하고 {{< ui >}}Save{{< /ui >}}를 클릭합니다.

## 개인 랜딩 페이지 설정 {#set-a-personal-landing-page}

모든 사용자는 자신의 계정에만 적용되는 개인 랜딩 페이지를 설정할 수 있습니다. 해당 사용자에게는 개인 랜딩 페이지가 조직 랜딩 페이지보다 우선 적용됩니다.

개인 랜딩 페이지 설정 방법:

1. [**Personal Settings > Home Page**][3]로 이동합니다.
2. 사용 가능한 옵션 중 하나를 선택하거나 Product Page 카드에서 특정 제품 페이지를 선택합니다.
3. {{< ui >}}Save{{< /ui >}} 버튼을 클릭합니다.

조직 랜딩 페이지를 복원하려면 {{< ui >}}Org Default{{< /ui >}}을 선택하고 {{< ui >}}Save{{< /ui >}}를 클릭합니다.

### Datadog App을 랜딩 페이지로 사용 {#use-a-datadog-app-as-the-landing-page}

[Datadog App][4]을 조직 전체 또는 개인 랜딩 페이지로 사용하려면 {{< ui >}}App{{< /ui >}}을 선택한 다음, 앱을 검색하여 선택합니다. {{< ui >}}App{{< /ui >}} 옵션에는 Apps View(`apps_run`) 권한이 필요하며, 목록에는 액세스 권한이 있는 게시된 앱만 포함됩니다.

앱을 랜딩 페이지로 설정해도 해당 앱이나 [연결][5]에 대한 액세스 권한이 부여되지는 않습니다. 앱에 액세스할 수 없거나 랜딩 페이지 앱이 삭제 또는 게시 취소된 사용자는 해당 앱을 랜딩 페이지로 사용할 수 없습니다. 선택한 앱을 사용할 수 없게 되면 설정 페이지에 메시지가 표시됩니다. 다른 앱이나 다른 랜딩 페이지 옵션을 선택하세요.

[1]: https://app.datadoghq.com/organization-settings/
[2]: https://app.datadoghq.com/organization-settings/preferences
[3]: https://app.datadoghq.com/personal-settings/home-page
[4]: /ko/actions/datadog_apps/
[5]: /ko/actions/connections/