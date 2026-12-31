증분 쿼리가 새 데이터 가져오기를 중단할 때 경보를 받으려면 `pipelines.database_checkpoint_value`에 대해 `query_name`별로 그룹화하고 **Change** 경보 유형을 사용하는 [메트릭 모니터][101]를 만드세요. 평가 기간 동안의 변경량이 `0` 이하일 때 경보를 보내도록 모니터를 설정하세요.

쿼리 일정과 표에 새 행이 추가되는 일반적인 간격보다 긴 평가 기간을 선택하세요. 데이터가 드물게 들어오는 표나 실행 일정의 간격이 긴 쿼리에는 잘못된 경보를 방지하기 위해 더 긴 평가 기간을 사용하세요.

체크포인트 값이 감소할 때 경보를 보내도록 설정할 수도 있습니다. 감소는 쿼리가 시작 체크포인트 값에서 다시 시작되었음을 의미하며, 이로 인해 데이터가 중복될 수 있습니다. 이런 현상이 언제 발생하는지는 [체크포인트 값](#checkpoint-values)을 참조하세요.

**참고**: `pipelines.database_checkpoint_value`은 숫자 및 타임스탬프 증분 열에 대해서만 내보내집니다. 다른 열 유형의 경우 대신 `pipelines.database_checkpoint_last_updated_timestamp_seconds`을 모니터링하세요.

[101]: /ko/monitors/types/metric/?tab=change
