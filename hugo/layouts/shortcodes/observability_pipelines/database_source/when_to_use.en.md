You can use this source to:

- Periodically extract transaction or access records stored in {{ .Get "source" }} for audit and compliance reporting.
- Analyze, alert, and build dashboards on event data stored in {{ .Get "source" }}. For example:
  - Application logs: Many legacy, regulated, or IoT devices write records to {{ .Get "source" }} tables. These events often contain session activity, device information, and custom application logs. The {{ .Get "source" }} source lets you extract the data you want and ingest it as logs for downstream alerting and investigation.
  - Operational events and business-critical records: Many organizations store operational events in {{ .Get "source" }} as a system of record. These databases contain data such as ERP, billing, order, inventory, ticketing, and fulfillment information. Teams often query tables for dashboards, scheduled alerts, and investigations.
  - Edge device telemetry: Some smaller devices write events, such as diagnostics, maintenance, and errors, into SQL tables. For example, a pacemaker syncs periodically and saves the records in {{ .Get "source" }}, which a DevOps team then uses in their logging tool.
- Pull user or product information stored in {{ .Get "source" }} to assist in troubleshooting issues or investigating threats.
