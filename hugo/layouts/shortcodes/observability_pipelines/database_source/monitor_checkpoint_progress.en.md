To get alerted when an incremental query stops pulling new data, create a [metric monitor][101] with the **Change** alert type on `pipelines.database_checkpoint_value`, grouped by `query_name`. Set the monitor to alert when the change over the evaluation window is less than or equal to `0`.

Choose an evaluation window longer than both your query schedule and the typical gap between new rows in the table. For tables that receive data infrequently or queries on a long schedule, use a longer window to avoid false alerts.

You can also alert when the checkpoint value decreases. A decrease means the query restarted from its starting checkpoint value, which can result in duplicate data. See [Checkpoint values](#checkpoint-values) for when this happens.

**Note**: `pipelines.database_checkpoint_value` is only emitted for numeric and timestamp incremental columns. For other column types, monitor `pipelines.database_checkpoint_last_updated_timestamp_seconds` instead.

[101]: /monitors/types/metric/?tab=change
