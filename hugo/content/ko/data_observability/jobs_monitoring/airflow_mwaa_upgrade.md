---
description: Amazon MWAA Airflow 2.7.2, 2.8.1 또는 2.9.2에서 apache-airflow-providers-openlineage를
  설치할 때 발생하는 종속성 충돌을 해결하세요.
further_reading:
- link: /data_observability/jobs_monitoring/airflow/?tab=amazonmwaa
  tag: 설명서
  text: 'Apache Airflow용 Data Observability: Jobs Monitoring 활성화'
title: Airflow 2.7.2, 2.8.1 또는 2.9.2용 Amazon MWAA에서 OpenLineage 공급자를 업그레이드하세요.
---
## 개요 {#overview}

Amazon MWAA 환경에서 Airflow `2.7.2`, `2.8.1` 또는 `2.9.2`를 실행 중인 경우 이 가이드를 사용하세요.

이러한 Airflow 버전의 경우, Apache Airflow 제약 조건 파일은 이전 `apache-airflow-providers-openlineage` 및 OpenLineage 패키지 버전을 고정합니다. 이러한 버전은 알려진 안정성 및 호환성 문제를 일으킬 수 있으며, 이는 Data Observability 경험을 저하시킬 수 있습니다.

이러한 수정 사항이 포함된 공급자 버전을 사용하려면 제약 조건 파일과 `requirements.txt`에서 업그레이드된 버전을 고정합니다. 사용하는 제약 조건 파일은 Airflow 버전 및 현재 `requirements.txt`에 따라 다릅니다.

- **Airflow 2.7.2 또는 2.9.2(`requirements.txt`**에 `--constraint` 줄이 없는 경우): 해당 버전에 맞는 Apache Airflow 제약 조건 파일을 다운로드하고 그 안의 OpenLineage 고정 사항을 업데이트합니다.
- **Airflow 2.8.1(`requirements.txt`**에 `--constraint` 줄이 없는 경우): OpenLineage 고정 사항만 포함된 `constraints.txt` 파일을 생성합니다. MWAA는 2.8.1에서 Apache Airflow 제약 조건 파일을 적용하지 않으므로, 이 파일은 다른 패키지를 변경하지 않은 상태로 둡니다. MWAA는 설치 중에 `apache-airflow`을 해당 환경의 버전으로 고정하므로 Airflow 자체는 업그레이드되지 않습니다.
- **모든 버전(`requirements.txt`**에 `--constraint` 줄이 있는 경우): 해당 제약 조건 파일에서 OpenLineage 고정 사항을 업데이트합니다.

<div class="alert alert-warning">사용 중인 Airflow 버전에 맞는 제약 조건 파일을 사용합니다. 버전이 맞지 않는 파일은 고정되지 않은 패키지를 <code>pandas</code> and <code>numpy</code> 새 주 버전으로 업그레이드하거나(2.7.2 및 2.9.2), 다른 패키지와 충돌을 일으킬 수 있습니다(2.8.1).</div>

MWAA 종속성 및 제약 조건 동작에 대한 자세한 내용은 [Python 종속성][3]에 관한 AWS 문서를 참조하세요. 공급자 호환성 및 요구 사항을 검토하려면 [OpenLineage 공급자 문서][4]를 참조하세요.

기본 설정 단계는 [Apache Airflow용 Data Observability: Jobs Monitoring 활성화][1]를 참조하세요.

## 기타 MWAA 버전의 경우 {#for-other-mwaa-versions}

MWAA 환경에서 이 가이드에 나열되지 않은 Airflow 버전을 실행 중인 경우 사용 중인 Airflow 버전과 호환되는 최신 `apache-airflow-providers-openlineage` 릴리스를 사용하는 것이 좋습니다. [Airflow OpenLineage 공급자 호환성 표][8]를 사용하여 해당 릴리스를 선택한 다음 동일한 제약 조건 패턴을 따르세요.

1. 제약 조건 파일에서 OpenLineage 공급자 고정 사항과 필요한 모든 OpenLineage 종속성 고정 사항을 업데이트합니다. `requirements.txt`에서 이미 제약 조건 파일을 참조하고 있다면 해당 파일을 편집합니다. 그렇지 않은 경우, 사용 중인 Airflow 및 Python 버전에 맞는 Apache Airflow 제약 조건 파일을 다운로드하여 편집합니다. MWAA는 Airflow 2.7.2부터 2.10.3까지는 Python 3.11을 사용하고, Airflow 3을 포함한 Airflow 2.11 이후 버전부터는 Python 3.12를 사용합니다.
2. `requirements.txt`에서 동일한 버전을 고정하고, 첫 번째 줄이 제약 조건 파일을 참조하는지 확인합니다.
3. 두 파일을 MWAA S3 버킷에 업로드하고 MWAA 환경을 업데이트합니다.

Airflow 버전에 따라, `requirements.txt`에서 제약 조건 파일을 지정하지 않으면 MWAA는 해당 버전에 맞는 Apache Airflow 제약 조건 파일을 적용합니다. 해당 파일에서 시작하면 다른 패키지가 MWAA에서 설치하는 버전으로 유지됩니다.

사용 중인 Airflow 버전에서 사용할 수 있는 호환 가능한 최신 공급자 릴리스를 사용하는 것이 좋습니다. 공급자 릴리스에 따라 최소 지원 Airflow 버전이나 필수 종속성 버전이 변경될 수 있으므로 업데이트하기 전에 [OpenLineage 공급자 변경 로그][9]를 검토하세요.

## 요구 사항 {#requirements}

- MWAA 환경에 구성된 Amazon S3 버킷에 대한 액세스 권한
- `requirements.txt` 및 MWAA 환경 구성 업데이트 권한

## 권장 버전 {#recommended-versions}

다음 표는 Apache Airflow 제약 조건 파일에 의해 고정된 기본 버전과 각 Airflow 버전에 대해 권장되는 업그레이드 버전을 보여줍니다.

| 패키지 | Airflow 2.7.2 | Airflow 2.8.1 | Airflow 2.9.2 |
|---|---|---|---|
| `apache-airflow-providers-openlineage` | 기본값: 1.1.0 <br/> 업그레이드: **1.14.0** - [Datadog 패치 휠][6] | 기본값: 1.4.0 <br/> 업그레이드: **1.14.0** | 기본값: 1.8.0  <br/> 업그레이드:**2.2.0** |
| `apache-airflow-providers-common-sql` | 기본값: 1.7.2 <br/> 업그레이드: 변경 없음 | 기본값: 1.10.0 <br/> 업그레이드: **1.20.0** | 기본값: 1.14.0 <br/> 업그레이드: **1.21.0** |
| `apache-airflow-providers-common-compat` | 기본값: 해당 없음 <br/> 업그레이드: **1.2.2** - [Datadog 패치 휠][7] | 기본값: 해당 없음 <br/> 업그레이드: **1.2.1** | 기본값: 해당 없음 <br/> 업그레이드: **1.4.0** |
| `openlineage-integration-common` | 기본값: 1.3.1 <br/> 업그레이드: **1.24.2** | 기본값: 1.7.0 <br/> 업그레이드: **1.24.2** | 기본값: 1.16.0 <br/> 업그레이드: **1.31.0** |
| `openlineage-python` | 기본값: 1.3.1 <br/> 업그레이드: **1.24.2** | 기본값: 1.7.0 <br/> 업그레이드: **1.24.2** | 기본값: 1.16.0 <br/> 업그레이드: **1.31.0** |
| `openlineage-sql` | 기본값: 1.3.1 <br/> 업그레이드: **1.24.2** | 기본값: 1.7.0 <br/> 업그레이드: **1.24.2** | 기본값: 1.16.0 <br/> 업그레이드: **1.31.0** |

## 제약 조건 및 요구 사항 업데이트 {#update-constraints-and-requirements}

{{< tabs >}}
{{% tab "Airflow 2.7.2" %}}

Airflow 2.7.2는 업스트림 `apache-airflow-providers-openlineage` 1.14.0 패키지와 호환되지 않습니다. Datadog은 MWAA 2.7.2에서 사용할 수 있도록 완화된 Airflow 버전 제약 조건이 포함된 공급자 및 `common-compat` 패키지의 패치된 버전을 제공합니다.

1. 패치된 휠 파일을 다운로드하여 MWAA S3 버킷에 업로드합니다.

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   curl -Lo apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl \
     "https://docs.datadoghq.com/resources/whl/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl"
   curl -Lo apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl \
     "https://docs.datadoghq.com/resources/whl/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl"
   aws s3 cp apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl "s3://${MWAA_BUCKET}/dags/"
   aws s3 cp apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl "s3://${MWAA_BUCKET}/dags/"
   ```

2. 제약 조건 파일을 생성하거나 업데이트합니다.

   **`requirements.txt`에 `--constraint` 줄**이 없으면 Airflow 2.7.2용 Apache Airflow 제약 조건 파일을 다운로드하고 파일에 고정된 OpenLineage 버전을 업데이트합니다. `requirements.txt`에서 파일을 지정하지 않으면 MWAA가 이미 이 파일을 적용하므로 다른 패키지는 동일한 버전을 유지합니다.

   ```shell
   curl -fsSL -o airflow-constraints.txt \
     "https://raw.githubusercontent.com/apache/airflow/constraints-2.7.2/constraints-3.11.txt" \
   && sed -E \
     -e 's/^apache-airflow-providers-openlineage==.*/apache-airflow-providers-openlineage==1.14.0/' \
     -e 's/^openlineage-integration-common==.*/openlineage-integration-common==1.24.2/' \
     -e 's/^openlineage-python==.*/openlineage-python==1.24.2/' \
     -e 's/^openlineage[-_]sql==.*/openlineage-sql==1.24.2/' \
     airflow-constraints.txt > constraints.txt \
   && echo "apache-airflow-providers-common-compat==1.2.2" >> constraints.txt
   ```

   결과로 생성된 `constraints.txt`에는 다음 버전이 고정됩니다.

   ```text
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-compat==1.2.2
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

   **`requirements.txt`에 이미 `--constraint` 줄**이 있으면 해당 줄에서 참조하는 제약 조건 파일을 편집합니다. 줄이 URL을 참조하는 경우 해당 파일을 다운로드하고 로컬 복사본을 편집합니다.
   - 위에 표시된 대로 버전을 고정하고 해당 패키지의 기존 버전 고정 항목을 대체합니다. 파일에 `apache-airflow-providers-common-compat==1.2.2`의 버전이 고정되어 있지 않으면 추가합니다. Apache Airflow 제약 조건 파일에는 포함되어 있지 않습니다.
   - Apache Airflow 제약 조건 파일에는 `openlineage-sql`의 버전이 `openlineage_sql`로 나열되어 있습니다. 버전 고정 항목이 중복되면 설치에 실패하므로 해당 패키지의 버전 고정 항목을 하나 더 추가하는 대신 기존 줄을 바꿉니다.
   - `apache-airflow-providers-common-sql`에 대해서는 변경할 필요가 없습니다(기본 `1.7.2`는 호환됩니다).

3. 제약 조건 파일을 MWAA S3 버킷에 업로드합니다.

   ```shell
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

4. 패치된 휠과 제약 조건을 참조하도록 `requirements.txt`를 업데이트합니다.
   - `--constraint` 줄을 첫 번째 줄로 만들고 기존 `--constraint` 줄을 바꿉니다.
   - `apache-airflow-providers-openlineage` 및 `apache-airflow-providers-common-compat`에 대한 버전 고정을 포함하여 다음 블록에 있는 패키지의 기존 줄을 바꿉니다. 휠 경로는 해당 고정을 대체합니다.
   - 다른 패키지는 그대로 유지합니다.

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   /usr/local/airflow/dags/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl
   /usr/local/airflow/dags/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

5. 업데이트된 `requirements.txt` 파일을 업로드합니다.

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{% tab "Airflow 2.8.1" %}}

1. 제약 조건 파일을 생성하거나 업데이트합니다.

   **`requirements.txt`에 `--constraint` 줄**이 없으면 다음 줄만 포함하는 `constraints.txt` 파일을 만듭니다.

   ```text
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-sql==1.20.0
   apache-airflow-providers-common-compat==1.2.1
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

   **`requirements.txt`에 이미 `--constraint` 줄**이 있으면 해당 줄에서 참조하는 제약 조건 파일을 편집합니다. 줄이 URL을 참조하는 경우 해당 파일을 다운로드하고 로컬 복사본을 편집합니다.
   - 위에 표시된 고정을 설정하고 해당 패키지에 대한 기존 고정을 바꿉니다. 파일에 `apache-airflow-providers-common-compat==1.2.1`이 고정되어 있지 않으면 추가합니다. Apache Airflow 제약 조건 파일에는 포함되어 있지 않습니다.
   - Apache Airflow 제약 조건 파일에는 `openlineage-sql`의 버전이 `openlineage_sql`로 표시되어 있습니다. 버전 고정 항목이 중복되면 설치에 실패하므로 해당 패키지의 버전 고정 항목을 하나 더 추가하는 대신 기존 줄을 바꿉니다.
   - `sqlparse==0.5.1`를 설정합니다. `apache-airflow-providers-common-sql` 1.20.0에는 `sqlparse` 0.5.1 이상이 필요하며, Apache Airflow 제약 조건 파일은 `sqlparse==0.4.4` 버전을 고정합니다.

2. 제약 조건 파일을 MWAA S3 버킷에 업로드합니다.

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

3. 제약 조건 파일을 참조하고 업그레이드된 패키지 버전을 고정하도록 `requirements.txt`를 업데이트합니다.
   - `--constraint` 줄을 첫 번째 줄로 만들고 기존 `--constraint` 줄을 바꿉니다.
   - 다음 블록에 있는 패키지의 기존 줄을 바꿉니다.
   - 다른 패키지는 유지합니다.

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   apache-airflow-providers-openlineage==1.14.0
   apache-airflow-providers-common-sql==1.20.0
   apache-airflow-providers-common-compat==1.2.1
   openlineage-integration-common==1.24.2
   openlineage-python==1.24.2
   openlineage-sql==1.24.2
   ```

4. 업데이트된 `requirements.txt` 파일을 업로드합니다.

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{% tab "Airflow 2.9.2" %}}

1. 제약 조건 파일을 생성하거나 업데이트합니다.

   **`requirements.txt`에 `--constraint` 줄**이 없으면 Airflow 2.9.2용 Apache Airflow 제약 조건 파일을 다운로드하고 그 안의 OpenLineage 고정을 업데이트합니다. `requirements.txt`에서 파일을 지정하지 않으면 MWAA가 이미 이 파일을 적용하므로 다른 패키지는 동일한 버전을 유지합니다.

   ```shell
   curl -fsSL -o airflow-constraints.txt \
     "https://raw.githubusercontent.com/apache/airflow/constraints-2.9.2/constraints-3.11.txt" \
   && sed -E \
     -e 's/^apache-airflow-providers-openlineage==.*/apache-airflow-providers-openlineage==2.2.0/' \
     -e 's/^apache-airflow-providers-common-sql==.*/apache-airflow-providers-common-sql==1.21.0/' \
     -e 's/^openlineage-integration-common==.*/openlineage-integration-common==1.31.0/' \
     -e 's/^openlineage-python==.*/openlineage-python==1.31.0/' \
     -e 's/^openlineage[-_]sql==.*/openlineage-sql==1.31.0/' \
     -e 's/^sqlparse==.*/sqlparse==0.5.1/' \
     airflow-constraints.txt > constraints.txt \
   && echo "apache-airflow-providers-common-compat==1.4.0" >> constraints.txt
   ```

   결과로 생성된 `constraints.txt`에서 이러한 버전을 고정합니다. 또한 `apache-airflow-providers-common-sql` 1.21.0에서 요구하는 `sqlparse==0.5.1`를 설정합니다.

   ```text
   apache-airflow-providers-openlineage==2.2.0
   apache-airflow-providers-common-sql==1.21.0
   apache-airflow-providers-common-compat==1.4.0
   openlineage-integration-common==1.31.0
   openlineage-python==1.31.0
   openlineage-sql==1.31.0
   ```

   **`requirements.txt`에 이미 `--constraint` 줄**이 있으면 해당 줄에서 참조하는 제약 조건 파일을 편집합니다. 줄이 URL을 참조하는 경우 해당 파일을 다운로드하고 로컬 복사본을 편집합니다.
   - 위에 표시된 버전으로 고정하고 해당 패키지의 기존 버전 고정을 바꿉니다. 파일에서 `apache-airflow-providers-common-compat==1.4.0`의 버전을 고정하지 않았다면 추가합니다. Apache Airflow 제약 조건 파일에는 포함되어 있지 않습니다.
   - Apache Airflow 제약 조건 파일에는 `openlineage-sql`이 `openlineage_sql`로 나열되어 있습니다. 중복된 버전 고정은 설치 실패를 유발하므로, 해당 패키지의 버전 고정을 하나 더 추가하는 대신 기존 줄을 바꿉니다.
   - `sqlparse==0.5.1`를 설정합니다. `apache-airflow-providers-common-sql` 1.21.0에는 `sqlparse` 0.5.1 이상이 필요하며, Apache Airflow 제약 조건 파일은 `sqlparse==0.5.0`의 버전을 고정합니다.

2. 제약 조건 파일을 MWAA S3 버킷에 업로드합니다.

   ```shell
   MWAA_BUCKET=<MWAA_BUCKET_NAME>
   aws s3 cp constraints.txt "s3://${MWAA_BUCKET}/dags/constraints.txt"
   ```

3. 제약 조건 파일을 참조하고 업그레이드된 패키지 버전을 고정하도록 `requirements.txt`를 업데이트합니다.
   - `--constraint` 줄을 첫 번째 줄로 만들고 기존 `--constraint` 줄을 바꿉니다.
   - 다음 블록에 있는 패키지의 기존 줄을 바꿉니다.
   - 다른 패키지는 유지합니다.

   ```text
   --constraint /usr/local/airflow/dags/constraints.txt
   apache-airflow-providers-openlineage==2.2.0
   apache-airflow-providers-common-sql==1.21.0
   apache-airflow-providers-common-compat==1.4.0
   openlineage-integration-common==1.31.0
   openlineage-python==1.31.0
   openlineage-sql==1.31.0
   ```

4. 업데이트된 `requirements.txt` 파일을 업로드합니다.

   ```shell
   aws s3 cp requirements.txt "s3://${MWAA_BUCKET}/requirements.txt"
   ```

{{% /tab %}}
{{< /tabs >}}

## {#deploy-and-validate} 배포 및 검증

1. MWAA 콘솔에서 환경을 편집하고 `requirements.txt`의 새 객체 버전을 선택한 다음 변경 사항을 저장합니다.
2. 환경 업데이트가 완료될 때까지 기다립니다. 20~30분이 소요됩니다.
3. 요구 사항 설치 로그를 확인합니다. CloudWatch에서 환경의 작업자 로그 그룹(또는 스케줄러 로그 그룹)을 열고 `requirements_install_*` 로그 스트림을 연 다음 `ERROR` 줄이 포함되어 있지 않은지 확인합니다. MWAA는 pip에서 `requirements.txt` 설치에 실패해도 환경 업데이트가 성공했다고 보고합니다.
4. OpenLineage 이벤트를 내보내는 DAG 실행을 트리거합니다.
5. Datadog에서 [Data Observability: Jobs Monitoring][2] 페이지에 실행이 나타나는지 확인합니다.

## 문제 해결 {#troubleshooting}

- 업데이트 후 OpenLineage 이벤트가 도착하지 않으면 `requirements_install_*` 로그 스트림에서 pip `ResolutionImpossible` 오류와 같은 `ERROR` 줄을 확인합니다. pip가 실패하면 MWAA는 사용자의 패키지를 포함하여 `requirements.txt`에 있는 패키지를 하나도 설치하지 않습니다. 일반적인 원인은 사용 중인 제약 조건과 충돌하는 버전 고정입니다. 이러한 제약 조건은 사용자의 제약 조건 파일에 지정된 것이거나, Airflow 버전에 따라 사용자가 제약 조건을 지정하지 않았을 때 MWAA가 적용하는 것입니다.
- 종속성 해결에 실패하면 `constraints.txt` 및 `requirements.txt` 둘 다에 동일한 패키지 버전이 고정되어 있는지 확인합니다. 또한 `constraints.txt`에서 `openlineage-sql` 및 `openlineage_sql`와 같이 동일한 패키지의 버전을 두 번 고정하지 않는지 확인합니다.
- Airflow 2.8.1 및 2.9.2의 경우, Apache Airflow 제약 조건 파일을 기반으로 하는 제약 조건 파일은 `sqlparse==0.5.1`을 설정해야 합니다.
- Airflow 2.8.1에서 전체 Apache Airflow 제약 조건 파일로 `constraints.txt`을 생성한 경우, 해당 파일에 고정된 오래된 버전이 다른 요구 사항과 충돌할 수 있습니다. OpenLineage 고정 버전만 포함된 파일로 교체합니다.
- Airflow 2.7.2 및 2.9.2에서 `constraints.txt`에 OpenLineage 고정 버전만 포함되어 있으면 패키지가 예기치 않은 버전으로 업그레이드될 수 있습니다. OpenLineage 고정 버전이 업데이트된, 해당 버전에 맞는 Apache Airflow 제약 조건 파일로 교체합니다.
- MWAA가 이전 버전을 설치하는 경우 `requirements.txt`에서 `--constraint /usr/local/airflow/dags/constraints.txt`를 가리키고 해당 파일이 S3 `dags/` 경로에 있는지 확인하세요.
- 업로드 또는 읽기에 실패하면 MWAA 실행 역할에 필요한 S3 객체에 대한 액세스 권한이 있는지 확인하세요. 자세한 내용은 [Amazon MWAA 실행 역할][5]을 참조하세요.

## 사용자 지정 이미지를 관리하는 경우 {#if-you-manage-a-custom-image}

팀에서 사용자 지정 Airflow 이미지를 통해 패키지 버전을 관리하는 경우, 먼저 이미지 정의에서 패키지 버전을 업데이트한 다음 빌드된 이미지에서 `requirements.txt`를 다시 생성하여 제약 조건과 요구 사항이 일치하도록 하세요.

[1]: /ko/data_observability/jobs_monitoring/airflow/?tab=amazonmwaa
[2]: https://app.datadoghq.com/data-jobs/
[3]: https://docs.aws.amazon.com/mwaa/latest/userguide/connections-packages.html
[4]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/index.html
[5]: https://docs.aws.amazon.com/mwaa/latest/userguide/mwaa-create-role.html
[6]: /ko/resources/whl/apache_airflow_providers_openlineage-1.14.0-py3-none-any.whl
[7]: /ko/resources/whl/apache_airflow_providers_common_compat-1.2.2-py3-none-any.whl
[8]: /ko/data_observability/jobs_monitoring/airflow/#openlineage-provider-version-reference
[9]: https://airflow.apache.org/docs/apache-airflow-providers-openlineage/stable/changelog.html