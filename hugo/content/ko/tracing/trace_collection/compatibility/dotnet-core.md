---
aliases:
- /ko/tracing/compatibility_requirements/dotnet-core
- /ko/tracing/setup_overview/compatibility_requirements/dotnet-core
code_lang: dotnet-core
code_lang_weight: 70
description: .NET Tracer의 호환성 요구 사항
further_reading:
- link: tracing/trace_collection/dd_libraries/dotnet-core
  tag: 설명서
  text: 애플리케이션 계측
- link: https://github.com/DataDog/dd-trace-dotnet/tree/master/tracer/samples
  tag: Source Code
  text: 사용자 지정 계측 예시
- link: https://www.datadoghq.com/blog/asp-dotnet-core-monitoring/
  tag: 블로그
  text: 컨테이너화된 ASP.NET Core 애플리케이션 모니터링
title: .NET 및 .NET Core 호환성 요구 사항
type: multi-code-lang
---
Datadog .NET Tracer는 모든 .NET 기반 언어(예: C#, F#, Visual Basic)를 지원합니다. [트림된 앱에 대한 미리 보기 지원][12]이 있습니다.

.NET Tracer는 오픈 소스입니다. 자세한 내용은 [.NET Tracer 리포지토리][1]를 참조하세요.

## 지원되는 .NET 및 .NET Core 런타임 {#supported-net-and-net-core-runtimes}

.NET Tracer는 다음 .NET 및 .NET Core 버전에서 자동 계측을 지원합니다. 또한 [.NET Framework][2]도 지원합니다.

| .NET 버전         | Microsoft 지원 종료 | 지원 수준        | 패키지 버전      |
| -------------------- | --------------------- | -------------------- | -------------------- |
| .NET 10              | _2028-11-14_   | [GA](#support-ga)    | 최신(>= 3.31.0)   |
| .NET 9               | _2026-11-10_   | [GA](#support-ga)    | 최신(>= 3.6.0)    |
| .NET 8               | _2026-11-10_   | [GA](#support-ga)    | 최신(>= 2.42.0)   |
| .NET 7               | 2024-05-14          | [GA](#support-ga)    | 최신(>= 2.20.0)   |
| .NET 6               | 2024-11-12     | [GA](#support-ga)    | 최신(>= 2.0.0)    |
| .NET 5               | 2022-05-10          | [GA](#support-ga)    | 최신(>= 2.0.0)    |
| .NET Core 3.1        | 2022-12-13     | [GA](#support-ga)    | 최신               |
| .NET Core 3.0        | 2020-03-03         | [EOL](#support-eol)  | 권장되지 않음      |
| .NET Core 2.2        | 2019-12-23     | [EOL](#support-eol)  | 권장되지 않음      |
| .NET Core 2.1        | 2021-08-21       | [EOL](#support-eol)  | 권장되지 않음      |
| .NET Core 2.0        | 2018-10-01       | [EOL](#support-eol)  | 권장되지 않음      |

자세한 내용은 [Microsoft의 .NET 및 .NET Core 수명 주기 정책][3], [.NET 런타임 버전 수명 종료](#end-of-life-net-runtime-versions) 및 [.NET 런타임 지원 정책](#net-runtime-support-policy)에서 확인할 수 있습니다.

## 지원되는 운영 체제 {#supported-operating-systems}

.NET Tracer는 Windows 및 Linux 운영 체제에서 .NET 및 .NET Core 애플리케이션의 자동 계측을 지원합니다. CI Test Optimization에 한해 macOS를 지원합니다. .NET 및 .NET Core에서 지원하는 운영 체제에 대한 자세한 내용은 [.NET 릴리스 정보][19]에서 확인할 수 있습니다.

### Windows {#windows}

| 운영 체제             | 버전      | 지원 수준       | 패키지 버전       |
| -----------------------------|--------------|---------------------|-----------------------|
| Windows Server               | 2012+        | [GA](#support-ga)   | latest                |
| Windows Client               | 8.1+         | [GA](#support-ga)   | latest                |
| Windows Server (x86)         | 모든 버전 | [EOL](#support-eol) | < 3.0.0 (예: 2.48.0) |
| Windows Server               | < 2012       | [EOL](#support-eol) | < 3.0.0 (e.g. 2.48.0) |

**참고:** 'Windows Server'에는 모든 에디션과 설치 옵션이 포함됩니다.
- **에디션:** Datacenter, Standard, Essentials 등.
- **설치 옵션:** Server Core, Server with Desktop Experience, Nano Server(컨테이너 이미지 전용)

32비트(x86) 애플리케이션 계측은 64비트(x64) Windows에서 지원됩니다. ARM64 기반 Windows는 지원되지 않습니다.

### Linux {#linux}

.NET Tracer는 최소 libc 버전 호환성을 기준으로 Linux 배포판을 가능한 범위 내에서 지원합니다.

- x64: [glibc][20] 2.17 (from CentOS 7)
- arm64: [glibc][20] 2.23 (from Debian 10)
- Alpine x64: [musl][21] 1.2.2 (Alpine 3.14부터)
- Alpine arm64: [musl][21] 1.2.4 (Alpine 3.18부터)

| 운영 체제         | 버전 | 아키텍처 | 지원 수준                         | 패키지 버전                 |
| -------------------------|---------|---------------|---------------------------------------|---------------------------------|
| Alpine Linux (x64)       | 3.14+   |  x64          | [GA](#support-ga)                     | 최신 (.NET 5+ 전용, v1.27.0+) |
| Alpine Linux (arm64)     | 3.18+   |  arm64        | [GA](#support-ga)                     | 최신 (.NET 6+ 전용, v3.2.0+)  |
| CentOS Linux             | 7+      |  x64          | [유지 보수](#support-maintenance)   | 최신 (v4.0.0에서 EOL)          |
| CentOS Stream Linux      | 8       |  x64          | [유지 보수](#support-maintenance)   | 최신 (v4.0.0에서 EOL)          |
| Debian                   | 10+     |  x64, arm64   | [GA](#support-ga)                     | 최신                          |
| Fedora                   | 29+     |  x64          | [GA](#support-ga)                     | 최신                          |
| openSUSE                 | 15+     |  x64          | [GA](#support-ga)                     | 최신                          |
| Red Hat Enterprise Linux | 7+      |  x64          | [GA](#support-ga)                     | 최신                          |
| Ubuntu                   | 18.04+  |  x64, arm64   | [GA](#support-ga)                     | 최신                          |

### macOS {#macos}

.NET Tracer는 CI Test Optimization을 위해서만 macOS를 지원합니다.

| 운영 체제         | 버전 | 아키텍처 | 지원 수준           | 패키지 버전            |
| -------------------------|---------|---------------|-------------------------|----------------------------|
| macOS                    | 15.0+   |  x64, arm64   | [GA](#support-ga)       | 최신                     |
| macOS                    | 14.0    |  x64, arm64   | [EOL](#support-eol)     | <= 3.57.0                  |
| macOS                    | 13.0    |  x64, arm64   | [EOL](#support-eol)     | <= 3.30.0                  |
| macOS                    | 12.0    |  x64, arm64   | [EOL](#support-eol)     | <= 3.3.1                   |
| macOS                    | 11.0    |  x64          | [EOL](#support-eol)     | < 3.0.0                    |
| macOS                    | 11.0    |  arm64        | [EOL](#support-eol)     | < 3.0.0 (2.20.0에서 추가됨)  |

## 통합 {#integrations}

[.NET Tracer 최신 버전][4]은 다음 라이브러리를 자동으로 계측할 수 있습니다.

| 프레임워크 또는 라이브러리            | NuGet 패키지                                                                                        | 통합 이름     |
| ------------------------------- | ---------------------------------------------------------------------------------------------------- | -------------------- |
| ADO.NET                         | 모든 AdoNet 통합                                                                              | `AdoNet`             |
| Aerospike                       | `Aerospike.Client` 4.0.0+                                                                            | `Aerospike`          |
| ASP.NET Core                    | `Microsoft.AspNetCore`</br>`Microsoft.AspNetCore.App`</br>2.0+ 및 3.0+                              | `AspNetCore`         |
| Azure Functions                 | `Microsoft.Azure.Webjobs` 3.0+                                                                       | `AzureFunctions`     |
| Amazon DynamoDB                 | `AWSSDK.DynamoDBv2`  3.0+                                                                            | `AwsDynamoDb`        |
| Amazon Kinesis                  | `AWSSDK.Kinesis`  3.0+                                                                               | `AwsKinesis`         |
| Amazon SNS                      | `AWSSDK.SNS`  3.0+                                                                                   | `AwsSns`             |
| Amazon SQS                      | `AWSSDK.SQS`  3.0+                                                                                   | `AwsSqs`             |
| Azure Cosmos DB                 | `Microsoft.Azure.Cosmos` 3.6.0+                                                                      | `CosmosDb`           |
| Azure Event Hubs                | `Azure.Messaging.EventHubs` 5.9.2+                                                                   | `AzureEventHubs`     |
| Azure Service Bus               | `Azure.Messaging.ServiceBus` 7.14+                                                                   | `AzureServiceBus`    |
| Couchbase                       | `CouchbaseNetClient` 2.2.8+                                                                          | `Couchbase`          |
| Elasticsearch                   | `Elasticsearch.Net` 5.3.0+                                                                           | `ElasticsearchNet`   |
| GraphQL .NET                    | `GraphQL` 2.3.0+                                                                                     | `GraphQL`            |
| gRPC                            | `Grpc.Net.Client`2.30.0+ (.NET Core 3.0+ 전용)</br>`Grpc.Core` 2.30.0+</br>`Grpc.AspNetCore` 2.30.0+ | `Grpc`               |
| HotChocolate                    | `HotChocolate` 11.0.0+                                                                               | `HotChocolate`       |
| HttpClient / HttpMessageHandler | `System.Net.Http` 4.0+                                                                               | `HttpMessageHandler` |
| Kafka                           | `Confluent.Kafka` 1.4+                                                                               | `Kafka`              |
| IBM MQ                          | `amqmdnetstd` 9.0.0+                                                                                 | `IbmMq`              |
| MongoDB                         | `MongoDB.Driver.Core` 2.1.0+                                                                         | `MongoDb`            |
| MySql                           | `MySql.Data` 6.7.0+</br>`MySqlConnector` 0.61.0+                                                     | `MySql`              |
| Oracle                          | `Oracle.ManagedDataAccess` 4.122.0+                                                                  | `Oracle`             |
| PostgreSQL                      | `Npgsql` 4.0+                                                                                        | `Npgsql`             |
| 프로세스                         | `System.Diagnostics.Process` 4.0+                                                                    | `Process`            |
| RabbitMQ                        | `RabbitMQ.Client` 3.6.9+ .                                                                           | `RabbitMQ`           |
| Redis (ServiceStack 클라이언트)     | `ServiceStack.Redis` 4.0.48+                                                                         | `ServiceStackRedis`  |
| Redis (StackExchange 클라이언트)    | `StackExchange.Redis` 1.0.187+                                                                       | `StackExchangeRedis` |
| Service Fabric Remoting         | `Microsoft.ServiceFabric.Services.Remoting` 4.0.470+                                                 | `ServiceRemoting`    |
| SQLite                          | `System.Data.Sqlite` 2.0.0+ </br>`Microsoft.Data.Sqlite` 1.0.0+                                      | `Sqlite`             |
| SQL Server                      | `System.Data` 4.0.0+</br>`System.Data.SqlClient` 4.0.0+</br>`Microsoft.Data.SqlClient` 1.0.0+        | `SqlClient`          |
| WebClient / WebRequest          | `System.Net.Requests` 4.0+                                                                           | `WebRequest`         |

**참고**: Redis 6.0+는 `HELLO`, `MIGRATE`, 및 `ACL SETUSER`와 같은 명령에서 인라인 인증을 지원합니다.

  - **Datadog Trace Agent**: 트레이스 메타데이터에서 인증 파라미터가 자동으로 숨겨지도록 하려면 최소 `7.76.1` 버전 이상 사용을 권장합니다.
  - **Datadog Lambda Extension**(Serverless 환경): 최소 요구 버전은 `v28.0.0`입니다.

찾으시는 라이브러리가 없나요? 먼저 해당 라이브러리가 OpenTelemetry와 호환되는 관측 가능성 데이터를 생성하는지 확인합니다(자세한 내용은 [OpenTelemetry 계측 라이브러리 사용][13] 참조). 그렇지 않은 경우, Datadog은 지속적으로 지원 범위를 확대하고 있습니다. 도움이 필요하시면 [Datadog 팀에 문의][5]하세요.

## 지원이 종료된 .NET 런타임 버전 {#end-of-life-net-runtime-versions}

.NET Tracer는 .NET Core 2.0, 2.1, 2.2, 3.0, 3.1과 .NET 5 및 7에서 작동하지만, 이러한 버전은 수명이 다하여 Microsoft에서 더 이상 지원하지 않습니다. 자세한 내용은 [Microsoft 지원 정책][3]을 참조하세요. Datadog은 .NET 6 또는 .NET 8의 최신 패치 버전을 사용할 것을 권장합니다. 이전 버전의 .NET 및 .NET Core에서는 자동 계측을 활성화할 때 다음과 같은 런타임 문제가 발생할 수 있습니다.

| 문제                                                                          | 영향을 받는 .NET 버전                                   | 해결 방법                                                                           | 추가 정보                        |
|--------------------------------------------------------------------------------|----------------------------------------------------------|------------------------------------------------------------------------------------|-----------------------------------------|
| Linux/x64의 JIT 컴파일러 버그                                                  | 2.0.x,</br>2.1.0-2.1.11,</br>2.2.0-2.2.5                 | .NET Core를 최신 패치 버전으로 업그레이드하거나 링크된 이슈의 단계를 따름 | [DataDog/dd-trace-dotnet/issues/302][6] |
| 비 `en-US` 로캘에서 발생하는 리소스 조회 버그                                  | 2.0.0                                                    | .NET Core를 2.0.3 이상으로 업그레이드                                                | [dotnet/runtime/issues/23938][7]        |
| 종료 시 충돌을 일으키는 JIT 컴파일러 버그                                     | 2.0.0-2.2.x                                              | .NET Core를 3.1.0 이상으로 업그레이드                                                | [dotnet/runtime/pull/11885][15]         |
| JIT 컴파일러 버그                                                               | 2.x, 3.x, 5.x, 6.x, 7.x, 8.0.0-8.0.5                     | .NET을 8.0.6 이상으로 업그레이드                                                     | [dotnet/runtime/pull/73760][16]         |
| JIT 컴파일러 버그                                                               | .NET의 모든 버전                                     | 현재 해결 방법 없음                                                              | [dotnet/runtime/issues/85777][17]       |
| 런타임 메트릭과 함께 사용할 때 충돌을 일으키는 .NET 런타임 버그 | 6.0.0-6.0.10 | .NET 6.0.11 이상으로 업그레이드하거나 런타임 메트릭을 비활성화 | [dotnet/runtime/pull/76431][18]                                                    |                                         |
| 충돌을 일으키는 JIT 컴파일러 버그                                               | 2.x, 3.x, 5.x, 6.x, 7.x, 8.x                             | .NET을 9.0.0 이상으로 업그레이드                                                     | [dotnet/runtime/pull/95653][22]         |
| 충돌을 일으키는 JIT 컴파일러 버그                                               | 2.x, 3.x, 5.x, 6.x, 7.x, 8.x, 9.x, 10.x                  | .NET을 10.0.10 이상으로 업그레이드하세요.                                                   | [dotnet/runtime/issues/127957][23]      |
| 예외 필터에서 충돌을 일으키는 .NET 런타임 버그 (`catch ... when`)       | 9.x, 10.x                                                | `DD_PROFILING_EXCEPTION_ENABLED=0`을 설정하거나 .NET 11 이상으로 업그레이드하세요.             | [dotnet/runtime/issues/132462][24]      |

## 지원되는 Datadog Agent 버전 {#supported-datadog-agent-versions}

| Datadog Agent 버전 | 패키지 버전 |
|-----------------------|-----------------|
| [7.x][8]              | Latest          |
| [6.x][8]              | Latest          |
| [5.x][9]              | Latest          |

## .NET 런타임 지원 정책 {#net-runtime-support-policy}

.NET Tracer는 호스트 운영 체제, .NET 런타임, 특정 .NET 라이브러리 및 Datadog Agent/API에 의존합니다. 이러한 타사 소프트웨어 시스템은 특정 버전의 .NET 및 .NET Core를 지원합니다. 외부 소프트웨어가 더 이상 특정 버전의 .NET을 지원하지 않으면, .NET Tracer도 해당 버전에 대한 지원을 제한합니다.

### 지원 수준 {#levels-of-support}

| **수준**                                              | **지원 내용**                                                                                                                       |
|--------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------|
| <span id="support-unsupported">지원되지 않음</span>      |  구현 없음. [특별 요청 사항은 고객 지원팀에 문의하세요.][10]                                                                   |
| <span id="support-beta">미리 보기</span>                 |  초기 구현. 아직 모든 기능이 포함되어 있지 않을 수 있습니다. 새로운 기능 지원과 버그 및 보안 수정은 가능한 범위 내에서 제공됩니다. |
| <span id="support-ga">정식 출시(GA)</span> |  모든 기능의 완전한 구현. 새로운 기능 지원과 버그 및 보안 수정이 모두 제공됩니다.                                                 |
| <span id="support-maintenance">유지 관리</span>      |  기존 기능의 완전한 구현. 신규 기능은 제공되지 않습니다. 버그 및 보안 수정에 대한 지원만 제공됩니다.                           |
| <span id="support-eol">서비스 종료(EOL)</span>        |  지원 없음.                                                                                                                               |

### 패키지 버전 관리 {#package-versioning}

.NET Tracer는 [유의적 버전 관리][11]를 따릅니다.
버전 업데이트는 런타임 지원에 다음과 같은 변경 사항을 의미합니다.

  - **메이저 버전 업데이트** (예: `1.0.0`에서 `2.0.0`)는 모든 런타임에 대한 지원을 [Preview](#support-beta)/[GA](#support-ga)에서 [Maintenance](#support-maintenance)/[EOL](#support-eol)로 변경할 수 있습니다.
  - **마이너 버전 업데이트** (예: `1.0.0`에서 `1.1.0`)는 특정 런타임에 대한 지원 수준을 낮추지 않지만, 새로운 런타임에 대한 지원을 추가할 수는 있습니다.
  - **패치 버전 업데이트** (예: `1.0.0`에서 `1.0.1`)는 어떤 런타임에 대한 지원도 변경하지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-trace-dotnet
[2]: /ko/tracing/compatibility_requirements/dotnet-framework/
[3]: https://dotnet.microsoft.com/platform/support/policy/dotnet-core
[4]: https://github.com/DataDog/dd-trace-dotnet/releases/latest
[5]: /ko/help/
[6]: https://github.com/DataDog/dd-trace-dotnet/issues/302#issuecomment-603269367
[7]: https://github.com/dotnet/runtime/issues/23938
[8]: /ko/agent/basic_agent_usage/?tab=agentv6v7
[9]: /ko/agent/basic_agent_usage/?tab=agentv5
[10]: https://www.datadoghq.com/support/
[11]: https://semver.org/
[12]: https://www.nuget.org/packages/Datadog.Trace.Trimming/
[13]: /ko/opentelemetry/instrument/ddot_sdks/instrumentation_libraries/?tab=net
[15]: https://github.com/dotnet/runtime/pull/73760
[16]: https://github.com/dotnet/runtime/issues/11885
[17]: https://github.com/dotnet/runtime/issues/85777
[18]: https://github.com/dotnet/runtime/pull/76431
[19]: https://github.com/dotnet/core/tree/main/release-notes
[20]: https://www.gnu.org/software/libc/
[21]: https://musl.libc.org/
[22]: https://github.com/dotnet/runtime/issues/95653
[23]: https://github.com/dotnet/runtime/issues/127957
[24]: https://github.com/dotnet/runtime/issues/132462