---
aliases:
- /ko/tracing/compatibility_requirements/php
- /ko/tracing/setup_overview/compatibility_requirements/php
code_lang: php
code_lang_weight: 50
description: PHP tracer의 호환성 요구 사항
further_reading:
- link: tracing/trace_collection/dd_libraries/php
  tag: 설명서
  text: 애플리케이션 계측
title: PHP 호환성 요구 사항
type: multi-code-lang
---
<div class="alert alert-info">이 설명서는 PHP tracer v1.x용입니다. PHP tracer v0.x 설명서를 찾으시는 경우, 레거시 <a href="/tracing/trace_collection/compatibility/php_v0/">PHP 호환성 요구 사항
</a> 설명서를 참조하세요.</div>

## PHP APM에 대한 런타임 지원 정책 {#runtime-support-policy-for-php-apm}

PHP Datadog 트레이스 라이브러리는 오픈 소스이며, 자세한 내용은 [GitHub 리포지토리][1]를 참조하세요.

Datadog APM for PHP는 호스트 운영 체제, PHP 런타임의 특정 버전,
특정 PHP 라이브러리, Datadog Agent 또는 API에 정의된 종속성을 기반으로 구축됩니다.
이러한 버전이 유지 관리자에 의해 더 이상 지원되지 않으면 Datadog APM for PHP도 이에 대한 지원을 제한합니다.

#### 지원 수준 {#levels-of-support}

| **수준**                                              | **지원 내용**                                                                                                                         |
|--------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------|
| <span id="support-unsupported">지원되지 않음</span>      | 구현 없음. [특별한 요청은 고객 지원 팀에 문의하세요.][2]                                                              |
| <span id="support-beta">미리 보기</span>                 | 초기 구현. 아직 모든 기능이 포함되어 있지 않을 수 있습니다. 새로운 기능 지원과 버그 및 보안 수정은 가능한 범위 내에서 제공됩니다. |
| <span id="support-ga">정식 출시(GA)</span> | 모든 기능의 완전한 구현. 신규 기능, 버그 수정 및 보안 수정에 대한 완전한 지원이 제공됩니다.                                                 |
| <span id="support-maintenance">유지 관리</span>      | 기존 기능의 완전한 구현. 신규 기능은 제공되지 않습니다. 버그 및 보안 수정에 대한 지원만 제공됩니다.                            |
| <span id="support-legacy">레거시</span>                | 레거시 구현. 기능이 제한될 수 있으나 유지 보수는 제공되지 않습니다. 특별한 요청 사항은 [지원 팀에 문의][2]하세요.           |
| <span id="support-eol">지원 종료(EOL)</span>        | 지원 없음. 해당 버전을 계속 사용할 수는 있으나 버그 수정은 제공되지 않습니다.                                                                     |


PHP APM은 다음 PHP 버전(ZTS 및 NTS 모두)을 지원합니다.

<div class="alert alert-info">
<strong>참고:</strong>
PHP 5.x는 버전 1.0.0부터 지원되지 않습니다. PHP 5를 사용 중인 경우, 버전 <a href="https://github.com/DataDog/dd-trace-php/releases/tag/0.99.0">0.99</a>까지의 PHP tracer를 계속 사용할 수 있습니다.
<br>
애플리케이션에서 PHP 5.x 버전을 사용 중이며 비즈니스 요구 사항에 중요한 기능 요청이 있는 경우, <a href="https://www.datadoghq.com/support/">Datadog 지원팀</a>에 문의하세요.
<br>
<a href="https://www.php.net/supported-versions">공식적으로 지원되는 PHP 버전</a>, 특히 8.0 이상을 사용하세요.
</div>

| PHP 버전    | 지원 수준        | 패키지 버전 |
|:---------------|:---------------------|:----------------|
| 8.6.x          | 정식 출시 | > `1.27.0+`     |
| 8.5.x          | 정식 출시 | > `1.14.0+`     |
| 8.4.x          | 정식 출시 | > `1.5.0+`     |
| 8.3.x          | 정식 출시 | > `0.93.0+`     |
| 8.2.x          | General Availability | > `0.82.0+`     |
| 8.1.x          | General Availability | > `0.66.0+`     |
| 8.0.x          | 정식 출시 | > `0.52.0+`     |
| 7.4.x          | 정식 출시 | 모두             |
| 7.3.x          | 정식 출시 | 모두             |
| 7.2.x          | 정식 출시 | 모두             |
| 7.1.x          | 정식 출시 | 모두             |
| 7.0.x          | 정식 출시 | 모두             |
| 5.6.x          | EOL                  | < `1.0.0`      |
| 5.5.x          | EOL                  | < `1.0.0`      |
| 5.4.x          | EOL                  | < `1.0.0`      |

PHP APM은 다음 SAPI를 지원합니다.

| SAPI           | 지원 유형               |
|:---------------|:---------------------------|
| apache2handler | 지원되는 모든 PHP 버전 |
| cli            | 지원되는 모든 PHP 버전 |
| fpm-fcgi       | 지원되는 모든 PHP 버전 |
| cgi-fcgi       | 지원되는 모든 PHP 버전 |
| FrankenPHP     | 지원되는 모든 PHP 버전 |


## 지원되는 프로세서 아키텍처 {#supported-processor-architectures}

PHP APM은 다음 아키텍처를 지원합니다.

| 프로세서 아키텍처                 | 지원 수준     | 패키지 버전 | 지원 유형               |
|-----------------------------------------|-------------------|---------------|----------------------------|
| Linux GNU amd64 (`x86-64-linux-gnu`)    | [GA](#support-ga) | 모두           | 지원되는 모든 PHP 버전 |
| Linux MUSL amd64 (`x86-64-linux-musl`)  | [GA](#support-ga) | 모두           | 지원되는 모든 PHP 버전 |
| Linux GNU arm64 (`aarch64-linux-gnu`)   | [GA](#support-ga) | > `0.78.0`    | 지원되는 모든 PHP 버전 |
| Linux MUSL arm64 (`aarch64-linux-musl`) | [GA](#support-ga) | > `0.78.0`    | 지원되는 모든 PHP 버전 |
| Windows amd64 (`x86_64-windows`)        | [GA](#support-ga) | > `0.98.0`    | PHP 7.2+                   |

### Integrations {#integrations}

#### 웹 프레임워크 호환성 {#web-framework-compatibility}

기본적으로 Datadog은 **모든 PHP 웹 프레임워크를 지원하며**, 프레임워크 수준의 계측 또는 일반 웹 추적을 통해 즉시 사용할 수 있습니다.

프레임워크 수준의 계측에는 내부 메서드 추적 및 프레임워크별 태깅이 포함됩니다.

일반 웹 추적에는 지원되는 라이브러리(예: 데이터베이스 및 HTTP 클라이언트)에 대한 스팬 외에도 호출에서 발생한 지연 시간과 오류를 추적하기 위한 `web.request` 스팬이 포함됩니다.

다음 표는 Datadog이 성공적으로 추적하는 일부 프레임워크와 버전을 나열합니다.

**웹 프레임워크**:

| 모듈         | 버전                                | 지원 유형                | 계측 수준           |
|:---------------|:----------------------------------------|:----------------------------|:--------------------------------|
| CakePHP        | 2.x, 3.x, 4.x, 5.x                      | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| CodeIgniter    | 2.x                                     | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| CodeIgniter    | 3.x                                     | 지원되는 모든 PHP 버전  | 일반 웹 추적             |
| Drupal         |                                         | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| FuelPHP        | 1.1                                     | 지원되는 모든 PHP 버전  | 일반 웹 추적             |
| Laminas        |                                         | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| Laravel        | 4.2, 5.x, 6.x                           | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| Laravel 8+     | 8.x, 9.x, 10.x, 11.x (트레이서 `0.52.0+`) | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| Lumen          | 5.2+                                    | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| Magento        | 1                                       | 지원되는 모든 PHP 버전  | 일반 웹 추적             |
| Magento        | 2                                       | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| Neos Flow      | 1.1                                     | 지원되는 모든 PHP 버전  | 일반 웹 추적             |
| Phalcon        | 1.3, 3.4                                | 지원되는 모든 PHP 버전  | 일반 웹 추적             |
| RoadRunner     | {{< tooltip text="SDK" tooltip="RoadRunner는 SDK 구성 요소에 대한 의미론적 버전 관리(3.x)와 서버에 대한 날짜 기반 버전 관리(2024.x)라는 두 가지 버전 관리 체계를 사용합니다. 호환성을 확인하려면 SDK 버전을 참조하세요." >}} 2.x, 3.x                           | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| Slim           | 2.x, 3.x, 4.x                           | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| Symfony        | 2.x, 3.3, 3.4, 4.x, 5.x, 6.x, 7.x       | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| WordPress      | 4.x, 5.x, 6.x                           | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| Yii            | 2.0                                     | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| Zend Framework | 1.12, 1.21                              | 지원되는 모든 PHP 버전  | 프레임워크 수준 계측 |
| Zend Framework | 2.x                                     | 지원되는 모든 PHP 버전  | 일반 웹 추적             |

이 목록에 웹 프레임워크가 없더라도 최신 SDK 릴리스에서 기본적으로 지원된다는 점을 참고하세요.


Datadog은 PHP 웹 프레임워크에 대한 심층 추적 지원을 지속적으로 추가하고 있습니다. 추가 스팬 메타데이터 및 프레임워크 내부 동작에 대한 지원을 요청하려면 당사의 훌륭한 [지원 팀][3]에 문의하세요.

#### CLI 라이브러리 호환성 {#cli-library-compatibility}

CLI SAPI에서의 추적은 기본적으로 활성화되어 있습니다. PHP CLI 스크립트의 추적을 선택적으로 비활성화하려면 `DD_TRACE_CLI_ENABLED=false`를 설정합니다.

| 모듈          | 버전            | 지원 유형               |
|:----------------|:--------------------|:---------------------------|
| CakePHP Console | 2.x, 3.x            | 지원되는 모든 PHP 버전 |
| Laravel Artisan | 5.x, 8.x, 9.x, 10.x | 지원되는 모든 PHP 버전 |
| Symfony CLI     | 4.x, 5.x, 6.x, 7.x  | 지원되는 모든 PHP 버전 |

추가 CLI 라이브러리에 대한 지원을 요청하려면 당사의 훌륭한 [지원 팀][3]에 문의하세요.

#### Datastore 호환성 {#datastore-compatibility}

| 모듈                                                                  | 버전                   | 지원 유형               |
|-------------------------------------------------------------------------|----------------------------|----------------------------|
| Amazon RDS (PDO 또는 MySQLi 사용)                                        | *(지원되는 모든 PHP)*      | 지원되는 모든 PHP 버전 |
| Elasticsearch                                                           | 1+                         | 지원되는 모든 PHP 버전 |
| Eloquent                                                                | Laravel 지원 버전 | 지원되는 모든 PHP 버전 |
| Laravel Queues                                                          | Laravel 지원 버전 | 지원되는 모든 PHP 버전 |
| Memcache                                                                | *(지원되는 모든 PHP)*      | 지원되는 모든 PHP 버전 |
| Memcached                                                               | *(지원되는 모든 PHP)*      | 지원되는 모든 PHP 버전 |
| MongoDB - [mongo][4] 확장 기능 사용                                      | 1.4.x                      | 지원되는 모든 PHP 버전 |
| MySQLi                                                                  | *(지원되는 모든 PHP)*      | 지원되는 모든 PHP 버전 |
| PDO                                                                     | *(지원되는 모든 PHP)*      | 지원되는 모든 PHP 버전 |
| PhpRedis                                                                | 3, 4, 5                    | 지원되는 모든 PHP 버전 |
| Predis                                                                  | 1.1                        | 지원되는 모든 PHP 버전 |
| SQLSRV                                                                  | *(지원되는 모든 PHP)*      | 지원되는 모든 PHP 버전 |

**참고**: Redis 6.0+는 `HELLO`, `MIGRATE`, 및 `ACL SETUSER`와 같은 명령에서 인라인 인증을 지원합니다.

  - **Datadog Trace Agent**: 트레이스 메타데이터에서 인증 파라미터가 자동으로 숨겨지도록 하려면 최소 `7.76.1` 버전 이상 사용을 권장합니다.
  - **Datadog Lambda Extension**(Serverless 환경): 최소 요구 버전은 `v28.0.0`입니다.

추가 데이터 저장소에 대한 지원을 요청하려면 당사의 훌륭한 [지원 팀][3]에 문의하세요.

#### 라이브러리 호환성 {#library-compatibility}

| 모듈            | 버전                   | 지원 유형               |
|:------------------|:---------------------------|:---------------------------|
| [php-amqplib][10] | 2.x, 3.x                   | PHP 7.1+                   |
| Curl              | *(지원되는 모든 PHP)*      | 지원되는 모든 PHP 버전 |
| Guzzle            | 5.x, 6.x, 7.x              | 지원되는 모든 PHP 버전 |
| Laravel Queue     | Laravel 지원 버전 | 지원되는 모든 PHP 버전 |
| [OpenAI][11]      | OpenAI 지원 버전  | 지원되는 모든 PHP 버전 |
| Symfony Messenger | 4.4, 5.x, 6.x, 7.x         | 지원되는 모든 PHP 버전 |


추가 라이브러리에 대한 지원을 요청하려면 당사의 훌륭한 [지원 팀][3]에 문의하세요.

### PCNTL {#pcntl}

Datadog은 [pcntl][7]을 사용하여 포크된 프로세스를 추적하는 기능을 지원합니다. `pcntl_fork`에 대한 호출이 감지되면 전용 스팬이 생성되고 포크된 프로세스가 계측됩니다. 이는 `DD_TRACE_FORKED_PROCESS`을 사용하여 비활성화할 수 있습니다. 자세한 내용은 [라이브러리 구성 페이지][9]를 참조하세요.

애플리케이션이 `pcntl_unshare(CLONE_NEWUSER);`를 호출하고 트레이서가 설치된 경우, 애플리케이션이 치명적인 오류로 종료됩니다. 이는 `CLONE_NEWUSER`와 함께 `unshare`을 사용하려면 프로세스가 [스레드를 사용하지 않아야][8] 하는데, PHP 트레이서는 메인 프로세스를 차단하지 않고 Datadog Agent에 추적 데이터를 보내기 위해 별도의 스레드를 사용하기 때문에 발생합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-php
[2]: https://www.datadoghq.com/support/
[3]: /ko/help
[4]: https://pecl.php.net/package/mongo
[7]: https://www.php.net/manual/en/book.pcntl.php
[8]: https://man7.org/linux/man-pages/man2/unshare.2.html
[9]: /ko/tracing/trace_collection/library_config/php/#environment-variable-configuration
[10]: https://github.com/php-amqplib/php-amqplib
[11]: https://github.com/openai-php/client