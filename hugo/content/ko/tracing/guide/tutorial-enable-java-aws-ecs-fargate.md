---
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
title: 튜토리얼 - Fargate 기반 Amazon ECS에서 Java 애플리케이션에 대한 트레이싱 활성화
---
## 개요 {#overview}

이 튜토리얼에서는 Fargate를 사용하는 AWS Elastic Container Service (ECS) 클러스터에 설치된 샘플 Java 애플리케이션에서 트레이싱을 활성화하는 단계를 안내합니다. 이 시나리오에서는 Datadog Agent도 클러스터에 설치됩니다.

호스트, 컨테이너, 기타 클라우드 인프라 및 다른 언어로 작성된 애플리케이션을 포함한 다른 시나리오는 다른 [트레이싱 활성화 튜토리얼][1]을 참조하세요. 예를 들어 컨테이너나 EKS를 사용하는 일부 다른 튜토리얼에서는 자동 계측과 사용자 지정 계측 간에 Datadog에서 확인되는 차이점을 단계별로 설명합니다. 이 튜토리얼은 사용자 지정 계측을 완전히 적용한 예제로 바로 넘어갑니다.

또한 이 튜토리얼은 중급 수준의 AWS 주제를 다루므로 AWS 네트워킹 및 애플리케이션에 어느 정도 익숙해야 합니다. AWS에 익숙하지 않고 Datadog APM 설정의 기본 사항을 배우려는 경우 대신 호스트 또는 컨테이너 튜토리얼 중 하나를 사용하세요.

Java의 일반적인 트레이싱 설정에 관한 종합 문서는 [Java 애플리케이션 트레이싱][2]을 참조하세요.

### 전제 조건 {#prerequisites}

- Datadog 계정 및 [조직 API 키][3]
- Git
- Docker
- Terraform
- Amazon ECS
- 이미지 호스팅을 위한 Amazon ECR 리포지토리
- `AdministratorAccess` 권한이 있는 AWS IAM 사용자. 액세스 키와 비밀 액세스 키를 사용하여 로컬 자격 증명 파일에 프로필을 추가해야 합니다. 자세한 내용은 [AWS 자격 증명 파일 및 자격 증명 프로필 사용][20]을 참조하세요.

## 샘플 Java 애플리케이션 설치 {#install-the-sample-java-application}

이 튜토리얼의 코드 샘플은 GitHub의 [github.com/DataDog/apm-tutorial-java-host][9]에 있습니다. 시작하려면 저장소를 복제하세요.

{{< code-block lang="sh" >}}
git clone https://github.com/DataDog/apm-tutorial-java-host.git
{{< /code-block >}}

이 저장소에는 Docker 컨테이너 내에서 실행되도록 사전 구성된 다중 서비스 Java 애플리케이션이 포함되어 있습니다. 컨테이너를 만들기 위한 `docker-compose` YAML 파일은 `docker` 디렉터리에 있습니다. 이 튜토리얼에서는 애플리케이션용 컨테이너를 빌드하는 `service-docker-compose-ECS.yaml` 파일을 사용합니다.

`notes` 및 `calendar` 디렉터리 각각에는 Maven 또는 Gradle을 사용하여 애플리케이션을 빌드하기 위한 Dockerfile이 두 세트씩 있습니다. 이 튜토리얼은 Maven 빌드를 사용하지만, Gradle이 더 익숙하다면 빌드 명령을 적절히 변경하여 대신 사용할 수 있습니다.

샘플 애플리케이션은 `notes` 서비스용 API와 `calendar` 서비스용 API, 이렇게 두 개의 API를 가진 간단한 다중 서비스 Java 애플리케이션입니다. `notes` 서비스에는 인메모리 H2 데이터베이스에 저장된 메모를 위한 `GET`, `POST`, `PUT`, `DELETE` 엔드포인트가 있습니다. `calendar` 서비스는 요청을 받아 메모에 사용할 임의의 날짜를 반환할 수 있습니다. 두 애플리케이션 모두 자체 Docker 이미지가 있으며, 각각 고유한 작업과 컨테이너를 가진 별도의 서비스로 Amazon ECS에 배포합니다. ECS는 빌드 후 이미지를 게시하는 애플리케이션 이미지 저장소인 ECR에서 이미지를 가져옵니다.

### 초기 ECS 설정 {#initial-ecs-setup}

이 애플리케이션에는 AWS 프로필(ECS 클러스터를 생성하고 ECR에서 읽을 수 있는 올바른 권한으로 이미 구성됨), AWS 리전, Amazon ECR 저장소 추가를 포함한 몇 가지 초기 구성이 필요합니다.

`terraform/Fargate/global_constants/variables.tf`를 엽니다. 아래 변수 값을 올바른 AWS 계정 정보로 바꾸세요.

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

### 애플리케이션 이미지 빌드 및 업로드 {#build-and-upload-the-application-images}

Amazon ECR(컨테이너 이미지 레지스트리)에 익숙하지 않다면 [AWS CLI에서 Amazon ECR 사용][17]을 읽어보는 것이 도움이 될 수 있습니다.

샘플 프로젝트의 `/docker` 디렉터리에서 다음 명령을 실행하세요.

1. 이 명령에 사용자 이름과 비밀번호를 제공하여 ECR에 인증하세요.
   {{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>{{< /code-block >}}

2. 샘플 앱용 Docker 이미지를 빌드하고 플랫폼 설정을 사용자의 환경에 맞게 조정하세요.
   {{< code-block lang="sh" >}}
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build{{< /code-block >}}

3. ECR 대상을 사용해 컨테이너에 태그를 지정하세요.
   {{< code-block lang="sh" >}}
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

4. 컨테이너를 ECR 레지스트리에 업로드하세요.
   {{< code-block lang="sh" >}}
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

애플리케이션(트레이싱이 활성화되지 않은 상태)이 컨테이너화되어 ECS에서 가져올 수 있게 되었습니다.


### 애플리케이션 배포 {#deploy-the-application}

애플리케이션을 시작하고 트레이싱 없이 요청을 몇 개 보내세요. 애플리케이션이 어떻게 작동하는지 확인한 후, SDK와 Datadog Agent를 사용하여 계측을 수행하게 됩니다.

시작하려면 terraform 스크립트를 사용하여 Amazon ECS에 배포하세요.

1. `terraform/Fargate/Uninstrumented` 디렉터리에서 다음 명령을 실행하세요.

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

   **참고**: `terraform apply` 명령이 CIDR 블록 메시지를 반환하면, IP 주소를 가져오는 스크립트가 로컬 머신에서 작동하지 않은 것입니다. 이 문제를 해결하려면 `terraform/Fargate/Uninstrumented/security.tf` 파일에서 값을 수동으로 설정하세요. `load_balancer_security_group`의 `ingress` 블록에서 `cidr_blocks` 줄 중 주석 처리된 줄과 주석이 해제된 줄을 바꾸고, 새로 주석이 해제된 예제 줄을 사용 중인 컴퓨터의 IP4 주소로 업데이트하세요.

2. 로드 밸런서의 DNS 이름을 기록해 두세요. 샘플 앱에 대한 API 호출 시 해당 기본 도메인을 사용하게 됩니다. 인스턴스가 시작될 때까지 몇 분 정도 기다리세요.

3. 다른 터미널을 열고 API 요청을 보내 앱의 기능을 시험해 보세요. 메모 애플리케이션은 동일한 컨테이너에서 실행되는 인메모리 H2 데이터베이스에 데이터를 저장하는 REST API입니다. 몇 가지 명령을 보내세요.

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

이제 작동하는 Java 애플리케이션이 준비되었으므로, 트레이싱을 활성화하도록 구성합니다.

1. Dockerfile을 편집하여 애플리케이션이 트레이스를 생성하는 데 필요한 Java 트레이싱 패키지를 추가합니다. `notes/dockerfile.notes.maven` 파일을 열고 `dd-java-agent`를 다운로드하는 줄의 주석을 해제합니다.

   ```
   RUN curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

2. 동일한 `notes/dockerfile.notes.maven` 파일 내에서 트레이싱 없이 실행하기 위한 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 트레이싱을 활성화하여 애플리케이션을 실행하는 `ENTRYPOINT` 줄의 주석을 해제합니다.

   ```
   ENTRYPOINT ["java" , "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/notes-0.0.1-SNAPSHOT.jar"]
   ```

   다른 서비스인 `calendar`에 대해서도 이 단계를 반복합니다. `calendar/dockerfile.calendar.maven`를 열고 트레이싱 없이 실행하기 위한 `ENTRYPOINT` 줄을 주석 처리합니다. 그런 다음 트레이싱을 활성화하여 애플리케이션을 실행하는 `ENTRYPOINT` 줄의 주석을 해제합니다.

   ```
   ENTRYPOINT ["java", "-javaagent:../dd-java-agent.jar", "-Ddd.trace.sample.rate=1", "-jar" , "target/calendar-0.0.1-SNAPSHOT.jar"]
   ```

   이제 두 서비스 모두 자동 계측이 적용됩니다.

   <div class="alert alert-warning">이 샘플 명령들에 사용된 플래그, 특히 샘플링 비율은 이 튜토리얼 이외의 환경에 적합하지 않을 수 있습니다. 실제 환경에서 무엇을 사용해야 하는지에 대한 자세한 내용은 <a href="#tracing-configuration">트레이싱 구성</a>을 읽어보세요.</div>

3. 자동 계측은 편리하지만, 때로는 더 세밀한 스팬이 필요할 수 있습니다. Datadog의 Java DD Trace API를 사용하면 어노테이션이나 코드를 사용하여 코드 내에서 스팬을 지정할 수 있습니다. 일부 샘플 메서드를 추적할 수 있도록 코드에 어노테이션을 몇 개 추가합니다.

   `/notes/src/main/java/com/datadog/example/notes/NotesHelper.java`를 엽니다. 이 예제에는 코드에서 사용자 지정 트레이싱을 설정하는 다양한 방법을 보여주는 주석 처리된 코드가 이미 포함되어 있습니다.

4. 수동 추적을 지원하는 라이브러리를 가져오는 줄의 주석을 해제합니다.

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

5. 두 개의 공용 프로세스를 수동으로 추적하는 줄의 주석을 해제합니다. 다음은 추적에서 `operationName` 및 `resourceName`와 같은 측면을 지정하기 위해 `@Trace` 어노테이션을 사용하는 방법을 보여줍니다.
   ```java
   @Trace(operationName = "traceMethod1", resourceName = "NotesHelper.doLongRunningProcess")
   // ...
   @Trace(operationName = "traceMethod2", resourceName = "NotesHelper.anotherProcess")
   ```

6. 애플리케이션의 특정 코드 블록에 대해 별도의 스팬을 생성할 수도 있습니다. 스팬 내에 서비스 및 리소스 이름 태그와 오류 처리 태그를 추가합니다. 이 태그들은 Datadog 시각화에서 스팬과 메트릭을 보여주는 플레임 차트를 생성합니다. 비공개 메서드를 수동으로 추적하는 줄의 주석 처리를 해제합니다.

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
   그리고 오류에 태그를 설정하는 줄의 주석도 해제합니다.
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

7. `notes/pom.xml`을 열고 수동 추적을 위한 종속성을 구성하는 줄의 주석 처리를 해제하여 Maven 빌드를 업데이트합니다. `dd-trace-api` 라이브러리는 `@Trace` 어노테이션에 사용되며, `opentracing-util`와 `opentracing-api`은 수동 스팬 생성에 사용됩니다.

8. 각 `notes` 및 `calendar` 작업 정의에 Datadog Agent를 추가하되, Agent를 다른 곳에 설치하지 않고 각 AWS 작업 옆의 컨테이너에 추가합니다. `terraform/Fargate/Instrumented/main.tf`을 열고 이 샘플에 ECS Fargate에서 Datadog Agent를 실행하고 추적을 수집하는 데 필요한 기본 구성(다음 단계에서 구성할 API 키, ECS Fargate 활성화, APM 활성화)이 이미 포함되어 있는지 확인합니다. 이 정의는 `notes` 작업과 `calendar` 작업 모두에 제공됩니다.

9. API 키 변수에 값을 입력합니다. `terraform/Fargate/global_constants/variables.tf`을 열고 `output "datadog_api_key"` 섹션의 주석 처리를 해제한 다음 조직의 Datadog API 키를 입력합니다.

10. [Universal Service Tags][10]은 서로 다른 버전과 배포 환경에서 추적된 서비스를 식별하여 Datadog 내에서 상관관계를 분석하고 검색 및 필터링에 사용할 수 있도록 합니다. Unified Service Tagging에 사용되는 세 가지 환경 변수는 `DD_SERVICE`, `DD_ENV` 및 `DD_VERSION`입니다. ECS에 배포된 애플리케이션의 경우, 이러한 환경 변수는 컨테이너의 작업 정의 내에 설정됩니다.

    이 튜토리얼의 경우, `/terraform/Fargate/Instrumented/main.tf` 파일에는 이미 notes 및 calendar 애플리케이션에 대해 이러한 환경 변수가 정의되어 있습니다(예: `notes`의 경우):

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
           value : "calendar.apmlocaljava"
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
    And for `calendar`:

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

    You can also see that Docker labels for the same Universal Service Tags `service`, `env`, and `version` values are set. This allows you also to get Docker metrics once your application is running.

### 추적 구성 {#tracing-configuration}

Java SDK는 Java의 내장 Agent 및 모니터링 지원을 사용합니다. Dockerfile의 `-javaagent:../dd-java-agent.jar` 플래그는 Java SDK가 Java Agent로 실행될 수 있도록 JVM에 Java SDK의 위치를 알려줍니다. [https://www.baeldung.com/java-instrumentation][7]에서 Java Agent에 대해 자세히 알아보세요.

`dd.trace.sample.rate` 플래그는 이 애플리케이션의 샘플링 속도를 설정합니다. Dockerfile의 ENTRYPOINT 명령은 해당 값을 `1`으로 설정하며, 이는 모든 서비스 요청의 100%가 분석 및 표시를 위해 Datadog 백엔드로 전송됨을 의미합니다. 트래픽이 적은 테스트 애플리케이션의 경우 이 설정으로 충분합니다. 매우 많은 양의 데이터가 발생하므로 프로덕션 환경이나 트래픽이 많은 환경에서는 이 작업을 수행하지 마세요. 대신 요청의 일부만 샘플링하세요. 0에서 1 사이의 값을 선택하세요. 예를 들어, `-Ddd.trace.sample.rate=0.1`은 요청의 10%에 대한 추적을 Datadog으로 보냅니다. [추적 구성 설정][14] 및 [샘플링 메커니즘][15]에 대해 자세히 읽어보세요.

명령어의 샘플링 속도 플래그가 `-jar` 플래그 _앞_에 나타나는 것을 확인하세요. 이는 애플리케이션이 아닌 Java 가상 머신을 위한 매개변수이기 때문입니다. 애플리케이션에 Java Agent를 추가할 때 올바른 위치에 플래그를 지정했는지 확인하세요.

### 애플리케이션 이미지 다시 빌드 및 업로드 {#rebuild-and-upload-the-application-image}

[이전과 동일한 단계](#build-and-upload-the-application-images)를 사용하여 추적 기능이 활성화된 이미지를 다시 빌드하세요.
{{< code-block lang="sh" >}}
aws ecr get-login-password --region us-east-1 | docker login --username <YOUR_AWS_USER> --password-stdin <USER_CREDENTIALS>
DOCKER_DEFAULT_PLATFORM=linux/amd64 docker-compose -f service-docker-compose-ECS.yaml build
docker tag docker_notes:latest <ECR_REGISTRY_URL>:notes
docker tag docker_calendar:latest <ECR_REGISTRY_URL>:calendar
docker push <ECR_REGISTRY_URL>:notes
docker push <ECR_REGISTRY_URL>:calendar{{< /code-block >}}

추적 기능이 활성화된 다중 서비스 애플리케이션이 컨테이너화되어 ECS에서 가져올 수 있게 되었습니다.

## 추적 확인을 위한 앱 실행 {#launch-the-app-to-see-traces}

애플리케이션을 재배포하고 API를 호출하여 테스트하세요.

1. 계측된 버전의 구성 파일을 사용하여 [이전과 동일한 terraform 명령](#deploy-the-application)으로 Amazon ECS에 애플리케이션을 재배포하세요. `terraform/Fargate/Instrumented` 디렉터리에서 다음 명령을 실행하세요.

   ```sh
   terraform init
   terraform apply
   terraform state show 'aws_alb.application_load_balancer'
   ```

2. 로드 밸런서의 DNS 이름을 기록해 두세요. 샘플 앱에 대한 API 호출 시 해당 기본 도메인을 사용하게 됩니다.

3. 인스턴스가 시작될 때까지 몇 분 정도 기다리세요. 애플리케이션용 컨테이너가 준비될 때까지 몇 분 정도 기다리세요. 몇 가지 curl 명령을 실행하여 계측된 앱을 테스트하세요.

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

4. 잠시 기다린 후 Datadog의 [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][11]로 이동하면 API 호출에 해당하는 추적 목록을 볼 수 있습니다.

   {{< img src="tracing/guide/tutorials/tutorial-java-container-traces2.png" alt="APM Trace Explorer의 샘플 앱에서 생성된 추적" style="width:100%;" >}}

   `h2`의 역할은 이 튜토리얼에 사용되는 내장 인메모리 데이터베이스이며, `notes`의 역할은 Spring Boot 애플리케이션입니다. 추적 목록에는 모든 스팬, 시작 시간, 스팬으로 추적된 리소스, 소요 시간이 표시됩니다.

몇 분이 지나도 추적이 보이지 않으면 Traces Search 필드의 필터를 모두 지우세요(때때로 사용하지 않는 `ENV` 등의 환경 변수로 필터링될 수 있습니다).

### 추적 검사 {#examine-a-trace}

Traces 페이지에서 `POST /notes` 추적을 클릭하면 각 스팬이 얼마나 걸렸는지, 스팬이 완료되기 전에 다른 어떤 스팬이 발생했는지 보여주는 플레임 차트를 볼 수 있습니다. 그래프 상단의 막대는 이전 화면에서 선택한 스팬입니다(이 경우 노트 애플리케이션으로의 초기 진입점).

막대의 너비는 완료까지 걸린 시간을 나타냅니다. 더 낮은 깊이의 막대는 더 높은 깊이의 막대가 지속되는 동안 완료되는 스팬을 나타냅니다.

Trace Explorer에서 `GET` 요청 중 하나를 클릭하면 다음과 같은 플레임 차트를 볼 수 있습니다.

{{< img src="tracing/guide/tutorials/tutorial-java-container-custom-flame.png" alt="사용자 지정 계측이 포함된 GET 추적용 플레임 차트입니다." style="width:100%;" >}}

수동 스팬을 생성한 `privateMethod`은 다른 호출과 별도의 블록으로 표시되며 다른 색상으로 강조 표시됩니다. `@Trace` 어노테이션을 사용한 다른 메서드는 `notes` 애플리케이션의 `GET` 요청과 동일한 서비스 및 색상으로 표시됩니다. 사용자 지정 계측은 강조 및 모니터링이 필요한 코드의 핵심 부분이 있을 때 유용합니다.

자세한 내용은 [Custom Instrumentation][12]을 읽어보세요.

단일 서비스를 추적하는 것은 훌륭한 시작이지만, 추적의 진정한 가치는 요청이 서비스 전반에 걸쳐 어떻게 흐르는지 확인하는 데 있습니다. 이를 _분산 추적_이라고 합니다. 마지막 API 호출(노트에 날짜를 추가한 호출)에 대한 추적을 클릭하여 두 서비스 간의 분산 추적을 확인하세요.

{{< img src="tracing/guide/tutorials/tutorial-java-container-distributed.png" alt="분산 추적을 위한 플레임 차트입니다." style="width:100%;" >}}

`notes` 애플리케이션에서는 아무것도 변경하지 않았다는 점에 유의하세요. Datadog은 `notes`에서 `calendar`로 HTTP 호출을 수행하는 데 사용되는 `okHttp` 라이브러리와 `notes` 및 `calendar`에서 HTTP 요청을 수신하는 데 사용되는 Jetty 라이브러리를 자동으로 계측합니다. 이를 통해 추적 정보가 한 애플리케이션에서 다른 애플리케이션으로 전달되어 분산 추적이 캡처됩니다.

탐색을 마쳤으면 모든 리소스를 정리하고 배포를 삭제하세요.

```sh
aws ecs delete-service --cluster apm-tutorial-ec2-java --service datadog-agent --profile <PROFILE> --region <REGION>
terraform destroy
```

## 문제 해결 {#troubleshooting}

트레이스가 예상대로 수신되지 않으면 Java 트레이서의 디버그 모드를 설정하세요. 자세한 내용은 [디버그 모드 활성화][13]를 읽어보세요.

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
[20]: https://docs.aws.amazon.com/sdk-for-java/latest/developer-guide/credentials-profiles.html