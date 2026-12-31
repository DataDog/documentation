---
aliases:
- /ko/agent/amazon_ecs/apm
description: Amazon ECS에서 실행되는 컨테이너화된 애플리케이션에 대한 APM 트레이스 수집 구성
further_reading:
- link: /agent/amazon_ecs/logs/
  tag: 설명서
  text: 애플리케이션 로그 수집
- link: /agent/amazon_ecs/tags/
  tag: 설명서
  text: 컨테이너에서 내보내는 모든 데이터에 태그 할당
title: ECS 애플리케이션 트레이싱
---
## 개요 {#overview}

ECS 컨테이너에서 트레이스를 수집하려면 아래 설명된 대로 Agent와 애플리케이션 컨테이너 모두의 작업 정의를 업데이트합니다. 이전에 사용한 [작업 정의 파일][3]을 수정하고 [업데이트된 작업 정의를 등록][4]하거나, Amazon 웹 UI에서 직접 작업 정의를 편집할 수 있습니다.

활성화되면 Datadog Agent 컨테이너는 동일한 호스트에 있는 다른 애플리케이션 컨테이너에서 방출되는 트레이스를 수집합니다.

APM 연결에는 Unix 도메인 소켓(UDS)과 AWS 인스턴스 메타데이터 서비스(IMDS)에서 호스트 IP 주소를 가져오는 TCP/IP 방식의 두 가지 옵션이 있습니다. Datadog은 가장 리소스 효율적이고 IMDS에 대한 액세스나 시작 매개변수 수정이 필요 없으며 언어별로 동일한 설정이 가능하므로 UDS 옵션 사용을 권장합니다.

TCP/IP 전략은 다음과 같은 경우에 사용해야 합니다.
- UDS가 지원되지 않는 Windows 기반 환경에서
- Datadog Agent 컨테이너의 `user`를 기본 루트 사용자가 아닌 다른 사용자로 변경하는 경우
- 보안 요구 사항으로 인해 애플리케이션 컨테이너에서 [ECS 호스트 볼륨][6]을 사용할 수 없는 경우

## 트레이스를 수신하도록 Datadog Agent 구성 {#configure-the-datadog-agent-to-accept-traces}

{{< tabs >}}
{{% tab "Unix Domain Socket(UDS)" %}}
### Unix 도메인 소켓(UDS) {#unix-domain-socket-uds}
실행 중인 ECS 컨테이너에서 모든 트레이스를 수집하려면 아래 구성으로 [기존 ECS 설정][1]의 Agent 작업 정의를 업데이트합니다.

필요한 기본 구성을 확인하려면 [datadog-agent-ecs-apm-uds.json][2]을 참고합니다. Datadog Agent 컨테이너의 작업 정의에서 `mountPoints` 및 `volumes`를 설정하여 `dd-sockets` 마운트를 구성합니다. 이 작업은 기본 호스트 `/var/run/datadog`의 소스 경로를 Agent 컨테이너에 마운트합니다.

```json
{
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            "image": "public.ecr.aws/datadog/agent:latest",
            ...
            "mountPoints": [
                ...
                {
                    "containerPath": "/var/run/datadog",
                    "readOnly": false,
                    "sourceVolume": "dd-sockets"
                }
            ]
        }
    ],
    "volumes": [
        ...
        {
            "host": {
                "sourcePath": "/var/run/datadog"
            },
            "name": "dd-sockets"
        }
    ]
}
```
Datadog Agent는 APM 및 DogStatsD 기반 통신에 사용될 기본 `/var/run/datadog/apm.socket` 및 `/var/run/datadog/dsd.socket` 소켓 파일을 유지 관리합니다.

[1]: /ko/containers/amazon_ecs/?tab=awscli#manual-setup
[2]: /ko/resources/json/datadog-agent-ecs-apm-uds.json
{{% /tab %}}
{{% tab "TCP" %}}

### TCP/IP {#tcpip}
1. 실행 중인 ECS 컨테이너에서 모든 트레이스를 수집하려면 아래 구성으로 [기존 ECS 설정][1]의 Agent 작업 정의를 업데이트합니다.

    필요한 기본 구성을 확인하려면 [datadog-agent-ecs-apm.json][2]을 참고합니다. Datadog Agent 컨테이너의 작업 정의에서 프로토콜이 `tcp`인 `8126`의 호스트-컨테이너 포트에 대해 `portMappings`을 설정합니다.

    ```json
    {
      "containerDefinitions": [
        {
          "name": "datadog-agent",
          "image": "public.ecr.aws/datadog/agent:latest",
          "cpu": 100,
          "memory": 512,
          "essential": true,
          "portMappings": [
            {
              "hostPort": 8126,
              "protocol": "tcp",
              "containerPort": 8126
            }
          ],
          (...)
        }
      ]
    }
    ```

2. **Agent v7.17 이하**의 경우 다음 환경 변수를 추가합니다.
    ```json
    "environment": [
      (...)
      {
        "name": "DD_APM_ENABLED",
        "value": "true"
      },
      {
        "name": "DD_APM_NON_LOCAL_TRAFFIC",
        "value": "true"
      }
    ]
    ```

[1]: /ko/containers/amazon_ecs/?tab=awscli#manual-setup
[2]: /ko/resources/json/datadog-agent-ecs-apm.json
{{% /tab %}}
{{< /tabs >}}


Agent의 작업 정의를 위한 로컬 파일을 업데이트하는 경우 [업데이트된 작업 정의를 등록][4]합니다. 그러면 새 리비전이 생성됩니다. 그런 다음 Datadog Agent용 데몬 서비스에서 이 업데이트된 리비전을 참조할 수 있습니다.

## Datadog Agent에 트레이스를 제출하도록 애플리케이션 컨테이너 구성{#configure-your-application-container-to-submit-traces-to-datadog-agent}

### SDK 설치 {#install-the-sdk}
애플리케이션 언어에 맞는 [Datadog SDK 설치 지침][2]을 따릅니다. ECS의 경우 애플리케이션의 컨테이너 이미지에 SDK를 설치합니다.

### UDS 구성 제공{#provide-the-uds-configuration}

권장 전략은 Datadog Agent가 유지 관리하는 Unix Domain Socket(UDS)을 통해 통신하도록 애플리케이션을 구성하는 것입니다. 대신 TCP/IP 방식을 사용하는 경우 [프라이빗 IP 주소 제공](#provide-the-private-ip-address-for-the-ec2-instance) 단계로 진행하십시오.

애플리케이션의 작업 정의에서 이를 구성하려면 다음을 수행하십시오:
- Datadog Agent와 동일한 `dd-sockets` 방식을 적용합니다.
- 소켓을 대상으로 지정하려면 `DD_TRACE_AGENT_URL` 및 `DD_DOGSTATSD_URL` 환경 변수를 제공합니다.

```json
{
  "family": "APM-Example",
  "containerDefinitions": [
    {
      "name": "<CONTAINER_NAME>",
      "image": "<CONTAINER_IMAGE>",
      "environment": [
        {
          "name": "DD_TRACE_AGENT_URL",
          "value": "unix:///var/run/datadog/apm.socket"
        },
        {
          "name": "DD_DOGSTATSD_URL",
          "value": "unix:///var/run/datadog/dsd.socket"
        }
      ],
      "mountPoints": [
        {
          "containerPath": "/var/run/datadog",
          "readOnly": true,
          "sourceVolume": "dd-sockets"
        }
      ]
    }
  ],
  "volumes": [
    {
      "host": {
        "sourcePath": "/var/run/datadog"
      },
      "name": "dd-sockets"
    }
  ]
}
```

**참고:** 사용자 지정 DogStatsD 메트릭 또는 [런타임 메트릭][5]을 제출하는 경우에만 `DD_DOGSTATSD_URL`이 필요합니다.

배포가 완료되면 애플리케이션 컨테이너와 Datadog Agent 컨테이너가 `/var/run/datadog`에 있는 `sourcePath` 유형의 볼륨을 공유하며 이 폴더 내의 소켓을 통해 통신할 수 있습니다.

### EC2 인스턴스의 프라이빗 IP 주소 제공{#provide-the-private-ip-address-for-the-ec2-instance}
UDS를 사용하지 않는 경우 애플리케이션 컨테이너가 실행 중인 기본 EC2 인스턴스의 프라이빗 IP 주소를 SDK에 제공합니다. 이 주소는 SDK 엔드포인트의 호스트 이름입니다. 동일한 호스트에 있는 Datadog Agent 컨테이너(호스트 포트 활성화됨)가 이러한 트레이스를 수신합니다.

다음 방법 중 하나로 프라이빗 IP 주소를 동적으로 가져옵니다.

{{< tabs >}}
{{% tab "EC2 메타데이터 엔드포인트" %}}

[Amazon EC2 메타데이터 엔드포인트(IMDSv1)][1]를 통해 사설 IP 주소를 검색할 수 있습니다. 각 호스트의 프라이빗 IP 주소를 가져오려면 다음 URL을 curl로 호출합니다.

{{< code-block lang="curl" >}}
curl http://169.254.169.254/latest/meta-data/local-ipv4
{{< /code-block >}}

[인스턴스 메타데이터 서비스(IMDSv2)][2] 버전 2를 사용하는 경우:

{{< code-block lang="curl" >}}
TOKEN=$(curl -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
curl http://169.254.169.254/latest/meta-data/local-ipv4 -H "X-aws-ec2-metadata-token: $TOKEN"
{{< /code-block >}}

[1]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-instance-metadata.html
[2]: https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html
{{% /tab %}}
{{% tab "ECS 컨테이너 메타데이터 파일" %}}

[Amazon ECS 컨테이너 메타데이터 파일][1]을 통해 IMDS에 요청하지 않고도 사설 IP 주소를 검색할 수 있습니다. 각 호스트의 프라이빗 IP 주소를 가져오려면 먼저 [Amazon ECS 컨테이너 메타데이터][2]를 켭니다. 호스트에서 활성화되면 컨테이너는 `ECS_CONTAINER_METADATA_FILE` 환경 변수에 저장된 경로에 위치한 JSON 형식의 메타데이터 파일에 액세스할 수 있습니다.

이 파일을 읽을 수 있으며, `HostPrivateIPv4Address`의 값을 IP 주소로 사용할 수 있습니다.

{{< code-block lang="curl" >}}
cat $ECS_CONTAINER_METADATA_FILE | jq -r .HostPrivateIPv4Address
{{< /code-block >}}
    
[1]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/container-metadata.html#metadata-file-format
[2]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/enable-metadata.html
{{% /tab %}}
{{< /tabs >}}

트레이스를 보내는 각 애플리케이션 컨테이너에 대해 `DD_AGENT_HOST` 환경 변수를 설정하여 이 요청의 결과를 SDK에 제공합니다.

### Trace Agent 엔드포인트 구성 {#configure-the-trace-agent-endpoint}

ECS 애플리케이션의 변수가 시작 시점에 설정되는 경우(Java, .NET 및 PHP), 위 방법 중 하나를 사용하여 SDK 엔드포인트의 호스트 이름을 `DD_AGENT_HOST`를 통해 환경 변수로 **반드시** 설정해야 합니다. 아래 예제는 IMDSv1 메타데이터 엔드포인트를 사용하지만, 필요한 경우 다른 방법을 사용하도록 구성을 변경할 수 있습니다. 시작 스크립트가 진입점인 경우 이 호출을 스크립트에 포함하고, 그렇지 않으면 ECS 작업 정의의 `entryPoint`에 추가합니다. 컨테이너의 진입점을 재정의할 수 없는 경우 [고정 또는 사용자 지정 진입점이 있는 컨테이너](#containers-with-a-fixed-or-custom-entry-point)를 참조하세요.

지원되는 다른 언어(Python, JavaScript, Ruby 및 Go)의 경우 애플리케이션 소스 코드에서 호스트 이름을 설정할 수도 있습니다.

{{< programming-lang-wrapper langs="python,nodeJS,ruby,go,java,.NET,PHP" >}}

{{< programming-lang lang="python" >}}

#### 시작 시점 변수 {#launch-time-variable}
`<Python Startup Command>`을 대신 넣어 작업 정의의 `entryPoint`을 다음과 같이 업데이트합니다.

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Python Startup Command>"
]
```
Python의 경우 시작 명령은 일반적으로 `ddtrace-run python my_app.py`이지만 사용하는 프레임워크에 따라 달라질 수 있으며, [uWSGI][1]를 사용하거나 [`patch_all`를 사용하여 코드를 수동으로 계측][2]하는 경우가 그 예입니다.

[1]: https://ddtrace.readthedocs.io/en/stable/advanced_usage.html#uwsgi
[2]: https://ddtrace.readthedocs.io/en/stable/basic_usage.html#patch-all
{{< /programming-lang >}}

{{< programming-lang lang="nodeJS" >}}

#### 시작 시점 변수 {#launch-time-variable-1}
`<Node.js Startup Command>`을 대신 넣어 작업 정의의 `entryPoint`을 다음과 같이 업데이트합니다.

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Node.js Startup Command>"
]
```

#### 코드 {#code}
또는 SDK가 호스트 이름을 명시적으로 설정하도록 코드를 업데이트할 수 있습니다.

```javascript
const tracer = require('dd-trace').init();
const axios = require('axios');

(async () => {
  const { data: hostname } = await axios.get('http://169.254.169.254/latest/meta-data/local-ipv4');
  tracer.setUrl(`http://${hostname}:8126`);
})();
```

{{< /programming-lang >}}

{{< programming-lang lang="ruby" >}}

#### 시작 시점 변수 {#launch-time-variable-2}
작업 정의의 `entryPoint`을 다음과 같이 업데이트하며, `<Ruby Startup Command>`은 사용자 값으로 대체합니다.

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Ruby Startup Command>"
]
```

#### 코드 {#code-1}
또는 SDK가 호스트 이름을 명시적으로 설정하도록 코드를 업데이트할 수 있습니다.

```ruby
require 'datadog' # Use 'ddtrace' if you're using v1.x
require 'net/http'

Datadog.configure do |c|
  c.agent.host = Net::HTTP.get(URI('http://169.254.169.254/latest/meta-data/local-ipv4'))
end
```

{{< /programming-lang >}}

{{< programming-lang lang="go">}}

#### 시작 시점 변수 {#launch-time-variable-3}
작업 정의의 `entryPoint`을 다음과 같이 업데이트하며, `<Go Startup Command>`은 사용자 값으로 대체합니다.

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Go Startup Command>"
]
```

#### 코드 {#code-2}
또는 SDK가 호스트 이름을 명시적으로 설정하도록 코드를 업데이트할 수 있습니다. {{% tracing-go-v2 %}}

```go
package main

import (
    "net/http"
    "io/ioutil"
    "github.com/DataDog/dd-trace-go/v2/ddtrace/tracer"
)

func main() {
    resp, err := http.Get("http://169.254.169.254/latest/meta-data/local-ipv4")
    bodyBytes, err := ioutil.ReadAll(resp.Body)
    host := string(bodyBytes)
    if err == nil {
        //set the output of the curl command to the DD_AGENT_HOST env
        os.Setenv("DD_AGENT_HOST", host)
        // tell the trace agent the host setting
        tracer.Start(tracer.WithAgentAddr(host))
        defer tracer.Stop()
    }
    //...
}
```

{{< /programming-lang >}}

{{< programming-lang lang="java" >}}

#### 시작 시점 변수 {#launch-time-variable-4}
작업 정의의 `entryPoint`을 다음과 같이 업데이트하며, `<Java Startup Command>`은 사용자 값으로 대체합니다.

```java
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); <Java Startup Command>"
]
```
Java 시작 명령에 `-javaagent:/path/to/dd-java-agent.jar`을 포함해야 하며, 추가 예시는 [JVM에 SDK를 추가하기 위한 Java 추적 문서][1]를 참조하세요.

[1]: /ko/tracing/trace_collection/dd_libraries/java/?tab=containers#add-the-java-sdk-to-the-jvm
{{< /programming-lang >}}

{{< programming-lang lang=".NET" >}}

#### 시작 시점 변수 {#launch-time-variable-5}
작업 정의의 `entryPoint`을 다음과 같이 업데이트합니다. 설정되지 않은 경우 사용자의 `APP_PATH` 값으로 대체합니다.

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); dotnet ${APP_PATH}"
]
```

{{< /programming-lang >}}

{{< programming-lang lang="PHP" >}}

#### 시작 시점 변수 {#launch-time-variable-6}
작업 정의의 `entryPoint`을 다음과 같이 업데이트합니다.

```json
"entryPoint": [
  "sh",
  "-c",
  "export DD_AGENT_HOST=$(curl http://169.254.169.254/latest/meta-data/local-ipv4); php-fpm -F"
]
```

#### Apache {#apache}

Apache 및 `mod_php`의 경우 VirtualHost 또는 서버 구성 파일에서 `PassEnv`을 사용하여 `DD_AGENT_HOST`와 아래 예시의 [Unified Service Tagging][1]용 변수 등 기타 환경 변수를 설정합니다.

```
PassEnv DD_AGENT_HOST
PassEnv DD_SERVICE
PassEnv DD_ENV
PassEnv DD_VERSION
```

#### PHP fpm {#php-fpm}

ini 매개변수가 `clear_env=on`로 설정된 경우, 풀 워커 파일 `www.conf`에서 호스트로부터 환경 변수를 읽도록 구성해야 합니다. 이를 사용하여 `DD_AGENT_HOST` 및 아래 예시와 같이 [Unified Service Tagging][1]에 사용되는 변수 등 기타 환경 변수를 설정합니다.

```
env[DD_AGENT_HOST] = $DD_AGENT_HOST
env[DD_SERVICE] = $DD_SERVICE
env[DD_ENV] = $DD_ENV
env[DD_VERSION] = $DD_VERSION
```

[1]: https://docs.datadoghq.com/ko/getting_started/tagging/unified_service_tagging/
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

#### IMDSv2 {#imdsv2}
IMDSv2를 사용할 때, 이에 상응하는 `entryPoint` 구성은 다음과 같습니다. 위 예시와 같이 사용하는 언어에 따라 `<Startup Command>`을 적절한 명령으로 대체합니다.

```json
"entryPoint": [
  "sh",
  "-c",
  "export TOKEN=$(curl -X PUT \"http://169.254.169.254/latest/api/token\" -H \"X-aws-ec2-metadata-token-ttl-seconds: 21600\"); export DD_AGENT_HOST=$(curl -H \"X-aws-ec2-metadata-token: $TOKEN\" http://169.254.169.254/latest/meta-data/local-ipv4); <Startup Command>"
]
```

### 고정 또는 사용자 지정 진입점이 있는 Containers {#containers-with-a-fixed-or-custom-entry-point}

컨테이너 이미지의 `ENTRYPOINT`이 교체할 수 없는 사용자 지정 스크립트를 실행하는 경우, 다음 옵션 중 하나를 사용하여 애플리케이션을 Agent에 연결합니다.

#### UDS 사용(권장) {#use-uds-recommended}

[UDS](#provide-the-uds-configuration)를 사용하면 SDK가 소켓 파일을 통해 Agent에 연결됩니다. `DD_AGENT_HOST`을 설정하거나 컨테이너의 진입점을 변경할 필요가 없습니다. 애플리케이션의 작업 정의에 `DD_TRACE_AGENT_URL` 환경 변수와 `dd-sockets` 볼륨을 설정합니다.

#### 진입점 스크립트에서 `DD_AGENT_HOST` 설정 {#set-dd-agent-host-in-your-entry-point-script}

TCP를 사용하는 경우, 진입점 스크립트가 애플리케이션을 시작하기 전에 사설 IP 주소를 조회하도록 이미지의 진입점 스크립트에 조회 코드를 추가합니다. 예를 들면 다음과 같습니다.

```shell
#!/bin/sh
export DD_AGENT_HOST=$(curl -s http://169.254.169.254/latest/meta-data/local-ipv4)

# Existing startup logic
exec "$@"
```

인스턴스에 IMDSv2가 필요한 경우 먼저 토큰을 요청합니다.

```shell
TOKEN=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
export DD_AGENT_HOST=$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/local-ipv4)
```

`clear_env=on`을 사용하는 PHP-FPM의 경우 풀 워커 파일 `www.conf`에도 `env[DD_AGENT_HOST] = $DD_AGENT_HOST`을 설정합니다.

### Windows 컨테이너 {#windows-containers}

ECS에서 실행되는 Windows 컨테이너는 기본적으로 EC2 인스턴스 메타데이터 엔드포인트에 직접 액세스할 수 없습니다. 다음 방법 중 하나를 사용하여 EC2 사설 IP 주소로 `DD_AGENT_HOST`을 설정합니다.

#### ECS 컨테이너 메타데이터 파일 {#ecs-container-metadata-file}

ECS 컨테이너 메타데이터 파일은 추가 네트워크 구성 없이 호스트 사설 IP 주소를 제공합니다. 컨테이너의 `entryPoint`에서 메타데이터 파일을 읽고 `DD_AGENT_HOST`을 설정합니다. `<Windows Startup Command>`을 애플리케이션의 시작 명령으로 대체합니다.

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$env:DD_AGENT_HOST = (Get-Content -Path $env:ECS_CONTAINER_METADATA_FILE -Raw | ConvertFrom-Json).HostPrivateIPv4Address; <Windows Startup Command>"
]
```

.NET Framework 트레이서를 사용하는 IIS 애플리케이션의 경우 값을 [`datadog.json` 구성 파일][7]에 작성하고 IIS를 다시 시작합니다. 애플리케이션의 루트 디렉터리에 맞게 `datadog.json` 경로를 조정합니다.

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$private_ip = (Get-Content -Path $env:ECS_CONTAINER_METADATA_FILE -Raw | ConvertFrom-Json).HostPrivateIPv4Address; Set-Content -Path 'C:\\inetpub\\wwwroot\\datadog.json' -Value \"{ `\"DD_AGENT_HOST`\": `\"$private_ip`\" }\"; net stop /y was; net start w3svc; C:\\ServiceMonitor.exe w3svc"
]
```

#### 대안: EC2 메타데이터 엔드포인트 {#alternative-ec2-metadata-endpoint}

ECS 컨테이너 메타데이터 파일을 사용할 수 없는 경우 컨테이너 내에서 네트워크 경로를 구성하여 EC2 메타데이터 엔드포인트(`169.254.169.254`) 및 ECS 자격 증명 엔드포인트(`169.254.170.2`)에 액세스합니다.

부트스트랩 스크립트와 `DD_AGENT_HOST` 할당을 컨테이너의 `entryPoint`에 추가합니다. `<Windows Startup Command>`을 애플리케이션의 시작 명령으로 대체합니다.

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$gateway = (Get-NetRoute | Where { $_.DestinationPrefix -eq '0.0.0.0/0' } | Sort-Object RouteMetric | Select NextHop).NextHop; $ifIndex = (Get-NetAdapter -InterfaceDescription 'Hyper-V Virtual Ethernet*' | Sort-Object | Select ifIndex).ifIndex; New-NetRoute -DestinationPrefix 169.254.170.2/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; New-NetRoute -DestinationPrefix 169.254.169.254/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; $env:DD_AGENT_HOST = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4').Content; <Windows Startup Command>"
]
```

.NET Framework 트레이서를 사용하는 IIS 애플리케이션의 경우 값을 [`datadog.json` 구성 파일][7]에 작성하고 IIS를 다시 시작합니다. 애플리케이션의 루트 디렉터리에 맞게 `datadog.json` 경로를 조정합니다.

```json
"entryPoint": [
    "powershell",
    "-Command",
    "$gateway = (Get-NetRoute | Where { $_.DestinationPrefix -eq '0.0.0.0/0' } | Sort-Object RouteMetric | Select NextHop).NextHop; $ifIndex = (Get-NetAdapter -InterfaceDescription 'Hyper-V Virtual Ethernet*' | Sort-Object | Select ifIndex).ifIndex; New-NetRoute -DestinationPrefix 169.254.170.2/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; New-NetRoute -DestinationPrefix 169.254.169.254/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue; $private_ip = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4').Content; Set-Content -Path 'C:\\inetpub\\wwwroot\\datadog.json' -Value \"{ `\"DD_AGENT_HOST`\": `\"$private_ip`\" }\"; net stop /y was; net start w3svc; C:\\ServiceMonitor.exe w3svc"
]
```

또는 전체 시작 로직을 `.ps1` 파일에 추가하고 Dockerfile에서 참조합니다. 다음 예제에는 IIS 구성이 포함되어 있습니다.

```powershell
$gateway = (Get-NetRoute | Where { $_.DestinationPrefix -eq '0.0.0.0/0' } | Sort-Object RouteMetric | Select NextHop).NextHop
$ifIndex = (Get-NetAdapter -InterfaceDescription "Hyper-V Virtual Ethernet*" | Sort-Object | Select ifIndex).ifIndex
New-NetRoute -DestinationPrefix 169.254.170.2/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue
New-NetRoute -DestinationPrefix 169.254.169.254/32 -InterfaceIndex $ifIndex -NextHop $gateway -PolicyStore ActiveStore -ErrorAction SilentlyContinue
$private_ip = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4').Content
Set-Content -Path "C:\inetpub\wwwroot\datadog.json" -Value "{ `"DD_AGENT_HOST`": `"$private_ip`" }"
net stop /y was
net start w3svc
C:\ServiceMonitor.exe w3svc
```

```dockerfile
ENTRYPOINT ["powershell.exe", "C:\\app\\startup.ps1"]
```

**참고**: EC2 메타데이터 엔드포인트 예제는 IMDSv1을 사용합니다. 인스턴스에 IMDSv2가 필요한 경우 `Invoke-WebRequest` 호출을 토큰 기반 요청으로 바꿉니다.

```powershell
$token = (Invoke-WebRequest -UseBasicParsing -Method PUT -Uri 'http://169.254.169.254/latest/api/token' -Headers @{'X-aws-ec2-metadata-token-ttl-seconds'='21600'}).Content
$private_ip = (Invoke-WebRequest -UseBasicParsing -Uri 'http://169.254.169.254/latest/meta-data/local-ipv4' -Headers @{'X-aws-ec2-metadata-token'=$token}).Content
```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/container/amazon_ecs/
[2]: /ko/tracing/trace_collection/
[3]: /ko/containers/amazon_ecs/?tab=awscli#create-and-manage-the-task-definition-file
[4]: /ko/containers/amazon_ecs/?tab=awscli#register-the-task-definition
[5]: /ko/tracing/metrics/runtime_metrics
[6]: https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-properties-ecs-taskdefinition-hostvolumeproperties.html
[7]: /ko/tracing/trace_collection/library_config/dotnet-framework/#optional-configuration