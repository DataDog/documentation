---
description: EC2 시작 유형을 사용하여 Amazon ECS에 배포된 Java 애플리케이션의 분산 트레이싱을 활성화하는 단계별 튜토리얼
further_reading:
- link: /tracing/trace_collection/library_config/java/
  tag: 설명서
  text: 추가 SDK 구성 옵션
- link: /tracing/trace_collection/dd_libraries/java/
  tag: 설명서
  text: 상세 SDK 설정 지침
- link: /tracing/trace_collection/compatibility/java/
  tag: 설명서
  text: 자동 계측을 위해 지원되는 Java 프레임워크
- link: /tracing/trace_collection/custom_instrumentation/java/
  tag: 설명서
  text: 트레이스 및 스팬 수동 구성
- link: https://github.com/DataDog/dd-trace-java
  tag: Source Code
  text: 트레이싱 라이브러리 오픈 소스 코드 리포지토리
title: 튜토리얼 - EC2 기반 Amazon ECS에서 Java 애플리케이션에 대한 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 AWS Elastic Container Service(ECS) 클러스터에 설치된 샘플 Java 애플리케이션에서 트레이싱을 활성화하는 단계를 안내합니다. 이 시나리오에서는 Datadog Agent도 클러스터에 설치됩니다.

호스트, 컨테이너, 기타 클라우드 인프라 및 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오는 다른 [트레이싱 활성화 튜토리얼][1]을 참조하세요. 컨테이너나 EKS를 사용하는 튜토리얼과 같은 일부 다른 튜토리얼에서는 자동 계측과 사용자 지정 계측 간에 Datadog에서 나타나는 차이점을 단계별로 설명합니다. 이 튜토리얼은 사용자 지정 계측이 완전히 적용된 예제로 바로 넘어갑니다.

이 튜토리얼은 중급 수준의 AWS 주제도 다루므로 AWS 네트워킹과 애플리케이션에 어느 정도 익숙해야 합니다. AWS에 익숙하지 않고 Datadog APM 설정의 기본 사항을 배우려는 경우 대신 호스트 또는 컨테이너 튜토리얼 중 하나를 사용하세요.

Java에 대한 일반적인 포괄적 트레이싱 설정 문서는 [Java 애플리케이션 트레이싱][2]을 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- Docker
- Terraform
- Amazon ECS
- 이미지 호스팅을 위한 AWS ECR 리포지토리
- `AdministratorAccess` 권한이 있는 AWS IAM 사용자. 액세스 키와 비밀 액세스 키를 사용하여 로컬 자격 증명 파일에 프로필을 추가해야 합니다. 자세한 내용은 [AWS 자격 증명 파일 및 자격 증명 프로필 사용][20]을 참조하세요.

## 샘플 Java 애플리케이션 설치 {#install-the-sample-java-application}

이 튜토리얼의 코드 샘플은 GitHub의 [github.com/DataDog/apm-tutorial-java-host][9]에 있습니다. 시작하려면 저장소를 복제합니다.

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

저장소에는 Docker 컨테이너 내에서 실행되도록 사전 구성된 멀티 서비스 Java 애플리케이션이 포함되어 있습니다. 컨테이너를 만들기 위한 `docker-compose` YAML 파일은 `docker` 디렉토리에 있습니다. 이 튜토리얼에서는 애플리케이션용 컨테이너를 빌드하는 `service-docker-compose-ECS.yaml` 파일을 사용합니다.

`notes` 및 `calendar` 디렉토리 각각에는 Maven 또는 Gradle을 사용하여 애플리케이션을 빌드하기 위한 두 세트의 Dockerfile 파일이 있습니다. 이 튜토리얼에서는 Maven 빌드를 사용하지만, Gradle이 더 익숙하다면 빌드 명령을 적절히 변경하여 대신 사용할 수 있습니다.

샘플 애플리케이션은 `notes` 서비스와 `calendar` 서비스를 위한 두 개의 API가 있는 간단한 멀티 서비스 Java 애플리케이션입니다. `notes` 서비스에는 인메모리 H2 데이터베이스에 저장된 메모에 대한 `GET`, `POST`, `PUT` 및 `DELETE` 엔드포인트가 있습니다. `calendar` 서비스는 요청을 받아 메모에 사용할 임의의 날짜를 반환할 수 있습니다. 두 애플리케이션 모두 자체 Docker 이미지를 가지고 있으며, 각각 고유한 작업과 해당 컨테이너를 가진 별도의 서비스로 Amazon ECS에 배포합니다. ECS는 빌드 후 이미지를 게시하는 애플리케이션 이미지 저장소인 ECR에서 이미지를 가져옵니다.

### 초기 ECS 설정{#initial-ecs-setup}

애플리케이션에는 ECS 클러스터를 생성하고 ECR에서 읽을 수 있는 올바른 권한이 이미 구성된 AWS 프로필, AWS 리전 및 AWS ECR 저장소를 추가하는 것을 포함하여 몇 가지 초기 구성이 필요합니다.

`terraform/EC2/global_constants/variables.tf`를 엽니다. 아래 변수 값을 올바른 AWS 계정 정보로 바꿉니다.

```
output "aws_profile" {
    value = "<AWS_PROFILE>"
    sensitive = true
}

output "aws_region" {
    value = "<AWS_REGION>"
    sensitive = true
}

output "aws_ecr_repository" {
    value = "<AWS_ECR_REPOSITORY_URL>"
    sensitive = true
}
```

### 애플리케이션 이미지 빌드 및 업로드{#build-and-upload-the-application-images}

컨테이너 이미지 레지스트리인 Amazon ECR에 익숙하지 않다면 [AWS CLI에서 Amazon ECR 사용][17]을 읽어보세요.

샘플 프로젝트의 `/docker` 디렉터리에서 다음 명령을 실행합니다.

1. 이 명령에 사용자 이름과 비밀번호를 입력하여 ECR에서 인증합니다.
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. 플랫폼 설정을 사용 중인 플랫폼에 맞게 조정하여 샘플 앱용 Docker 이미지를 빌드합니다.
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. ECR 대상으로 컨테이너에 태그를 지정합니다.
   {{< code-block lang="sh" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. 컨테이너를 ECR 레지스트리에 업로드합니다.
   {{< code-block lang="sh" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

애플리케이션(트레이싱이 활성화되지 않음)이 컨테이너화되어 ECS에서 가져올 수 있는 상태가 되었습니다.


### 애플리케이션 배포 {#deploy-the-application}

애플리케이션을 시작하고 트레이싱 없이 몇 가지 요청을 보냅니다. 애플리케이션이 어떻게 작동하는지 확인한 후에는 SDK와 Datadog Agent를 사용하여 계측하게 됩니다.

시작하려면 Terraform 스크립트를 사용하여 Amazon ECS에 배포합니다.

1. `terraform/EC2/deployment` 디렉터리에서 다음 명령을 실행합니다.

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **참고**: `terraform apply` 명령이 CIDR 블록 메시지를 반환하면 IP 주소를 가져오는 스크립트가 로컬 머신에서 작동하지 않은 것입니다. 이를 해결하려면 `terraform/EC2/deployment/security.tf` 파일에서 값을 수동으로 설정합니다. `load_balancer_security_group`의 `ingress` 블록에서 두 `cidr_blocks` 줄 중 주석 처리할 줄을 바꾸고, 주석 처리를 해제한 예제 줄을 사용 중인 머신의 IP4 주소로 수정하십시오.

2. 로드 밸런서의 DNS 이름을 기록해 둡니다. 해당 기본 도메인을 샘플 앱에 대한 API 호출에 사용하게 됩니다. 인스턴스가 시작될 때까지 몇 분 정도 기다립니다.

3. 다른 터미널을 열고 API 요청을 보내 앱의 기능을 테스트합니다. 메모 애플리케이션은 동일한 컨테이너에서 실행되는 인메모리 H2 데이터베이스에 데이터를 저장하는 REST API입니다. 몇 가지 명령을 보냅니다.

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=hello'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes?id=1'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X PUT 'BASE_DOMAIN:8080/notes?id=1&desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"UpdatedNote"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`

      이 명령은 `notes` 및 `calendar` 서비스를 모두 호출합니다.

4. 애플리케이션이 실행되는 것을 확인한 후, 다음 명령을 실행하여 애플리케이션을 중지하고 AWS 리소스를 정리하면 트레이싱을 활성화할 수 있습니다.
   {{< code-block lang="sh" >}}
terraform destroy{{< /code-block >}}

## 트레이싱 활성화 {#enable-tracing}

이제 작동하는 Java 애플리케이션이 준비되었으므로 트레이싱을 활성화하도록 구성합니다.

1. 프로젝트에 Java 트레이싱 패키지를 추가합니다. Agent가 EC2 인스턴스에서 실행되므로 Dockerfile이 올바르게 구성되었는지 확인하며, 별도로 설치할 것은 없습니다. `notes/dockerfile.notes.maven` 파일을 열고 `dd-java-agent`를 다운로드하는 줄의 주석을 해제합니다.

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 동일한 `notes/dockerfile.notes.maven` 파일에서 트레이싱 없이 실행하기 위한 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 트레이싱을 활성화한 상태로 애플리케이션을 실행하는 `ENTRYPOINT` 줄의 주석을 해제합니다.

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   다른 서비스인 `calendar`에 대해서도 이 단계를 반복합니다. `calendar/dockerfile.calendar.maven`를 열고 트레이싱 없이 실행하기 위한 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 트레이싱을 활성화한 상태로 애플리케이션을 실행하는 `ENTRYPOINT` 줄의 주석을 해제합니다.

   ```
   ENTRYPOINT ["java", "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   이제 두 서비스 모두 자동 계측이 적용됩니다.

   <div class="alert alert-danger">이 샘플 명령의 플래그, 특히 샘플링 비율은 이 튜토리얼 밖의 환경에 적합하지 않을 수 있습니다. 실제 환경에서 무엇을 사용해야 하는지 알아보려면 <a href="#tracing-configuration">트레이싱 구성</a>을 참조하세요.</div>

3. 자동 계측은 편리하지만, 때로는 더 세밀한 스팬이 필요할 수 있습니다. Datadog의 Java DD Trace API를 사용하면 애너테이션이나 코드를 사용하여 코드 내에서 스팬을 지정할 수 있습니다. 코드에 몇 가지 애너테이션을 추가하여 일부 샘플 메서드를 추적합니다.

   `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`를 엽니다. 이 예제에는 코드에서 사용자 지정 추적을 설정하는 다양한 방법을 보여주는 주석 처리된 코드가 이미 포함되어 있습니다.

4. 수동 추적을 지원하는 라이브러리를 임포트하는 줄의 주석을 해제합니다.

   ```java
   import datadog.trace.api.Trace;
   import datadog.trace.api.DDTags;
   import io.opentracing.Scope;
   import io.opentracing.Span;
   import io.opentracing.Tracer;
   import io.opentracing.tag.Tags;
   import io.opentracing.util.GlobalTracer;
   import java.io.PrintWriter;
   import java.io.StringWriter
   ```

5. 두 개의 공용 프로세스를 수동으로 추적하는 줄의 주석을 해제합니다. 이는 추적에서 `operationName` 및 `resourceName`와 같은 측면을 지정하는 데 `@Trace` 애너테이션을 사용하는 방법을 보여줍니다.
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

6. 애플리케이션의 특정 코드 블록에 대해 별도의 스팬을 생성할 수도 있습니다. 스팬 내에 서비스 및 리소스 이름 태그와 오류 처리 태그를 추가합니다. 이러한 태그는 Datadog 시각화에서 스팬과 메트릭을 보여주는 플레임 차트를 생성합니다. 비공개 메서드를 수동으로 추적하는 줄의 주석을 해제합니다.

   ```java
           Tracer tracer = GlobalTracer.get();
           // Tags can be set when creating the span
           Span span = tracer.buildSpan("manualSpan1")
               .withTag(DDTags.SERVICE_NAME, "NotesHelper")
               .withTag(DDTags.RESOURCE_NAME, "privateMethod1")
               .start();
           try (Scope scope = tracer.activateSpan(span)) {
               // Tags can also be set after creation
               span.setTag("postCreationTag", 1);
               Thread.sleep(30);
               Log.info("Hello from the custom privateMethod1");
   ```
   오류에 태그를 설정하는 줄의 주석도 해제합니다.
   ```java
        } catch (Exception e) {
            // Set error on span
            span.setTag(Tags.ERROR, true);
            span.setTag(DDTags.ERROR_MSG, e.getMessage());
            span.setTag(DDTags.ERROR_TYPE, e.getClass().getName());

            final StringWriter errorString = new StringWriter();
            e.printStackTrace(new PrintWriter(errorString));
            span.setTag(DDTags.ERROR_STACK, errorString.toString());
            Log.info(errorString.toString());
        } finally {
            span.finish();
        }
   ```

7. `notes/pom.xml` 파일을 열고 수동 추적을 위한 종속성을 구성하는 줄의 주석을 해제하여 Maven 빌드를 업데이트합니다. `dd-trace-api` 라이브러리는 `@Trace` 애너테이션에 사용되며, `opentracing-util` 및 `opentracing-api`은 수동 스팬 생성에 사용됩니다.

8. [범용 서비스 태그][10]는 서로 다른 버전 및 배포 환경에서 추적된 서비스를 식별하여 Datadog 내에서 상관관계를 분석할 수 있도록 하며, 검색 및 필터링에 사용할 수 있도록 합니다. Unified Service Tagging에 사용되는 세 가지 환경 변수는 `DD_SERVICE`, `DD_ENV` 및 `DD_VERSION`입니다. ECS에 배포된 애플리케이션의 경우, 이러한 환경 변수는 컨테이너의 작업 정의 내에 설정됩니다.

   이 튜토리얼에서는 `/terraform/EC2/deployment/main.tf` 파일에 메모 및 캘린더 애플리케이션의 환경 변수가 이미 정의되어 있습니다. 예를 들어 `notes`의 경우:

   ```yaml
   ...

      name : "notes",
      image : "${module.settings.aws_ecr_repository}:notes",
      essential : true,
      portMappings : [
        {
          containerPort : 8080,
          hostPort : 8080
        }
      ],
      memory : 512,
      cpu : 256,
      environment : [
        {
          name : "CALENDAR_HOST",
          value : "localhost"
        },
        {
          name : "DD_SERVICE",
          value : "notes"
        },
        {
          name : "DD_ENV",
          value : "dev"
        },
        {
          name : "DD_VERSION",
          value : "0.0.1"
        }
      ],
      dockerLabels : {
        "com.datadoghq.tags.service" : "notes",
        "com.datadoghq.tags.env" : "dev",
        "com.datadoghq.tags.version" : "0.0.1"
      },
      ...
   ```
   그리고 `calendar`의 경우:

   ```yaml
   ...
      name : "calendar",
      image : "${module.settings.aws_ecr_repository}:calendar",
      essential : true,
      environment : [
        {
          name : "DD_SERVICE",
          value : "calendar"
        },
        {
          name : "DD_ENV",
          value : "dev"
        },
        {
          name : "DD_VERSION",
          value : "0.0.1"
        }
      ],
      dockerLabels : {
        "com.datadoghq.tags.service" : "calendar",
        "com.datadoghq.tags.env" : "dev",
        "com.datadoghq.tags.version" : "0.0.1"
      },
      ...
   ```

   동일한 범용 서비스 태그 `service`, `env` 및 `version` 값에 대한 Docker 레이블이 설정된 것도 확인할 수 있습니다. 이를 통해 애플리케이션이 실행되면 Docker 메트릭도 가져올 수 있습니다.

### 추적 구성 {#tracing-configuration}

Java SDK는 Java의 내장 에이전트 및 모니터링 지원을 사용합니다. Dockerfile의 `-javaagent:../dd-java-agent.jar` 플래그는 Java SDK가 Java Agent로 실행될 수 있도록 JVM에 Java SDK의 위치를 알려줍니다. [https://www.baeldung.com/java-instrumentation][7]에서 Java Agent에 대해 자세히 알아보세요.

`dd.trace.sample.rate` 플래그는 이 애플리케이션의 샘플링 속도를 설정합니다. Dockerfile의 ENTRYPOINT 명령은 해당 값을 `1`로 설정하며, 이는 모든 서비스 요청의 100%가 분석 및 표시를 위해 Datadog 백엔드로 전송됨을 의미합니다. 요청량이 적은 테스트 애플리케이션의 경우 이 설정은 괜찮습니다. 매우 많은 양의 데이터가 발생하므로 프로덕션 환경이나 트래픽이 많은 환경에서는 이 작업을 수행하지 마세요. 대신 요청의 일부만 샘플링하세요. 0에서 1 사이의 값을 선택하세요. 예를 들어, `-Ddd.trace.sample.rate=0.1`는 요청의 10%에 대한 추적을 Datadog으로 보냅니다. [추적 구성 설정][14] 및 [샘플링 메커니즘][15]에 대해 자세히 읽어보세요.

명령어의 샘플링 속도 플래그가 `-jar` 플래그 _앞에_ 나타나는 것을 확인하세요. 이는 애플리케이션이 아닌 Java 가상 머신을 위한 매개변수이기 때문입니다. Java Agent를 애플리케이션에 추가할 때 올바른 위치에 플래그를 지정했는지 확인하세요.

### 애플리케이션 이미지 다시 빌드 및 업로드{#rebuild-and-upload-the-application-image}

[이전과 동일한 단계](#build-and-upload-the-application-images)를 사용하여 추적 기능이 활성화된 이미지를 다시 빌드하세요:
{{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

추적 기능이 활성화된 다중 서비스 애플리케이션이 컨테이너화되어 ECS에서 가져올 수 있는 상태입니다.

## ECS에 Agent 배포 {#deploy-the-agent-on-ecs}

다음으로, Datadog Agent를 배포하여 계측된 애플리케이션에서 추적 데이터를 수집합니다. ECS 환경의 경우 Agent를 실행하기 위해 아무것도 다운로드할 필요가 없습니다. 대신 다음 단계에 따라 Datadog Agent 작업 정의를 생성하고, 해당 작업 정의를 AWS에 업로드한 다음, 해당 작업 정의를 사용하여 클러스터에 Agent 서비스를 생성합니다.

1. APM 추적 기능이 활성화된 상태로 Agent를 실행하기 위한 기본 구성을 제공하는 `terraform/EC2/dd_agent_task_definition.json`를 엽니다. Datadog 조직 API 키와 Datadog 사이트를 적절하게 제공합니다.

   ```yaml
   ...
   "environment": [
     {
       "name": "DD_API_KEY",
       "value": "<API_KEY_HERE>"
     },
     {
       "name": "DD_SITE",
       "value": "datadoghq.com"
     },
     ...
   ```

2. 프로필과 리전을 본인의 정보로 바꾸어 Agent 작업 정의를 등록합니다. `terraform/EC2` 폴더에서 다음을 실행합니다.

   ```sh
   aws ecs register-task-definition --cli-input-json file://dd_agent_task_definition.json --profile <AWS_PROFILE> --region <AWS_REGION>
   ```

   출력에서 다음 단계에 사용될 `taskDefinitionArn` 값을 기록해 둡니다.

3. 이전 단계의 작업 정의 ARN, AWS 프로필, AWS 리전을 제공하여 이 명령을 실행함으로써 클러스터에 Agent 서비스를 생성합니다.

   ```sh
   aws ecs create-service --cluster apm-tutorial-ec2-java --task-definition <TASK_DEFINITION_ARN> --launch-type EC2 --scheduling-strategy DAEMON --service-name datadog-agent --profile <PROFILE> --region <AWS_REGION>
   ```

## 앱 실행 및 추적 확인 {#launch-the-app-to-see-traces}

애플리케이션을 재배포하고 API를 테스트합니다.

1. [이전과 동일한 terraform 명령](#deploy-the-application)을 사용하여 애플리케이션을 Amazon ECS에 재배포합니다. `terraform/EC2/deployment` 디렉터리에서 다음 명령을 실행합니다.

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

2. 로드 밸런서의 DNS 이름을 기록해 둡니다. 해당 기본 도메인을 샘플 앱에 대한 API 호출에 사용하게 됩니다.

3. 인스턴스가 시작될 때까지 몇 분 정도 기다립니다. 애플리케이션 컨테이너가 준비될 때까지 몇 분 정도 기다립니다. curl 명령을 몇 개 실행하여 계측된 앱을 테스트합니다.

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=hello'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes?id=1'`
   : `{"id":1,"description":"hello"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X PUT 'BASE_DOMAIN:8080/notes?id=1&desc=UpdatedNote'`
   : `{"id":1,"description":"UpdatedNote"}`

   `curl -X GET 'BASE_DOMAIN:8080/notes'`
   : `[{"id":1,"description":"hello"}]`

   `curl -X POST 'BASE_DOMAIN:8080/notes?desc=NewestNote&add_date=y'`
   : `{"id":2,"description":"NewestNote with date 12/02/2022."}`
   : 이 명령은 `notes` 및 `calendar` 서비스를 모두 호출합니다.

4. 잠시 기다린 후 Datadog의 [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동하면 API 호출에 해당하는 추적 목록을 확인할 수 있습니다.

   {{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="APM Trace Explorer의 샘플 앱에서 생성된 추적" style="width:100%;" >}}

   `h2`은 이 튜토리얼을 위한 내장 인메모리 데이터베이스이며, `notes`는 Spring Boot 애플리케이션입니다. 추적 목록에는 모든 스팬, 시작 시간, 스팬으로 추적된 리소스, 소요 시간이 표시됩니다.

몇 분이 지나도 추적이 보이지 않으면 Traces Search 필드의 필터를 모두 지웁니다(사용하지 않는 `ENV` 같은 환경 변수로 필터링되는 경우가 있습니다).

### 추적 검사 {#examine-a-trace}

Traces 페이지에서 `POST /notes` 추적을 클릭하면 각 스팬이 소요된 시간과 스팬이 완료되기 전에 발생한 다른 스팬을 보여주는 플레임 차트를 볼 수 있습니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬(이 경우, 노트 애플리케이션으로의 초기 진입점)입니다.

막대의 너비는 완료하는 데 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

Trace Explorer에서 `GET` 요청 중 하나를 클릭하면 다음과 같은 플레임 차트가 표시됩니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="사용자 지정 계측이 포함된 GET 추적을 위한 플레임 차트입니다." style="width:100%;" >}}

`privateMethod`을 중심으로 생성한 수동 스팬은 다른 호출과 별도의 블록으로 표시되며 다른 색상으로 강조 표시됩니다. `@Trace` 애너테이션을 사용한 다른 메서드는 `notes` 애플리케이션인 `GET` 요청과 동일한 서비스 및 색상 아래에 표시됩니다. 사용자 지정 계측은 강조하고 모니터링해야 할 코드의 핵심 부분이 있을 때 유용합니다.

자세한 내용은 [사용자 지정 계측][12]을 읽어보세요.

단일 서비스를 추적하는 것도 훌륭한 시작이지만, 추적의 진정한 가치는 요청이 서비스 전반에 걸쳐 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 추적_이라고 합니다. 마지막 API 호출, 즉 노트에 날짜를 추가한 호출에 대한 추적을 클릭하여 두 서비스 간의 분산 추적을 확인하세요.

{{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="분산 추적의 플레임 차트" style="width:100%;" >}}

`notes` 애플리케이션에서는 아무것도 변경하지 않았다는 점에 유의하세요. Datadog은 `notes`에서 `calendar`로 HTTP 호출을 수행하는 데 사용된 `okHttp` 라이브러리와 `notes` 및 `calendar`에서 HTTP 요청을 수신하는 데 사용된 Jetty 라이브러리를 자동으로 계측합니다. 이를 통해 추적 정보가 한 애플리케이션에서 다른 애플리케이션으로 전달되어 분산 추적을 캡처할 수 있습니다.

탐색을 마쳤으면 모든 리소스를 정리하고 배포 항목을 모두 삭제하세요.

```sh
aws ecs delete-service --cluster apm-tutorial-ec2-java --service datadog-agent --profile <PROFILE> --region <REGION>
terraform destroy
```

## 문제 해결 {#troubleshooting}

예상대로 추적이 수신되지 않으면 Java 트레이서에 대한 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 읽어보세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tracing/guide/#enabling-tracing-tutorials
[2]: /ko/tracing/trace_collection/dd_libraries/java/
[3]: /ko/account_management/api-app-keys/
[4]: /ko/tracing/trace_collection/compatibility/java/
[6]: /ko/getting_started/site/
[8]: https://app.datadoghq.com/event/explorer
[7]: https://www.baeldung.com/java-instrumentation
[9]: https://github.com/DataDog/apm-tutorial-java-host
[10]: /ko/getting_started/tagging/unified_service_tagging/
[11]: https://app.datadoghq.com/apm/traces
[12]: /ko/tracing/trace_collection/custom_instrumentation/java/
[13]: /ko/tracing/troubleshooting/tracer_debug_logs/#enable-debug-mode
[14]: /ko/tracing/trace_collection/library_config/java/
[15]: /ko/tracing/trace_pipeline/ingestion_mechanisms/?tab=java
[17]: https://docs.aws.amazon.com/AmazonECR/latest/userguide/getting-started-cli.html
[18]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#create-and-provide-a-secret-that-contains-your-datadog-api-and-app-keys
[20]: https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/credentials.html