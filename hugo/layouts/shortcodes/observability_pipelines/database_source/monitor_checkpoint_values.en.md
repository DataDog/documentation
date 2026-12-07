To make sure every record reaches the destination at least once after an unexpected shutdown, find the last incremental column value in your destination's logs. Then set the query's starting checkpoint value to it:

1. Navigate to [Observability Pipelines](https://app.datadoghq.com/observability-pipelines).
1. Click your pipeline.
1. In the {{ .Get "source" }} source, enter the destination's last checkpoint value in the query's <span class="ui">Checkpoint value</span> field.
