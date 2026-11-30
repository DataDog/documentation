Datadog supports two collection approaches for metrics and resources:

- **Automatic project discovery (recommended)**: Assign IAM roles at the organization or folder level. Datadog automatically discovers and monitors all current and future projects in scope. Requires the corresponding Admin role at the chosen scope. You can still limit Datadog's monitoring scope with [project filters][101].
- **Manual per-project setup**: Assign IAM roles to specific projects. Use this approach when org- or folder-level admin access is not available, or to limit Datadog's monitoring scope.

[101]: /getting_started/integrations/google_cloud/#limit-monitored-projects
