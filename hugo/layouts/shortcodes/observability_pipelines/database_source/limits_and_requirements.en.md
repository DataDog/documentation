#### One database per pipeline

- You can have only one {{ .Get "source" }} source per pipeline. Multiple instances of the {{ .Get "source" }} source require separate pipelines.
- One pipeline can run only one SQL query.

#### Single-node execution requirements

- Observability Pipelines Workers are deployed in a share-nothing architecture.
- Datadog recommends deploying pipelines using the {{ .Get "source" }} source on one Worker node only. Otherwise, you run the risk of pulling duplicate data across multiple Workers.

### Manage credentials and IAM externally

- Database users, roles, and permissions must be created and managed outside of Datadog.
- Connection strings should reference environment variables for secrets.
