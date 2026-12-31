---
title: Database Monitoring Role Observability
description: See who can access your PostgreSQL data and how they got that access, without connecting to the database or querying system catalogs yourself.
further_reading:
- link: "/database_monitoring/"
  tag: "Documentation"
  text: "Database Monitoring"
- link: "/database_monitoring/schema_explorer/"
  tag: "Documentation"
  text: "Schema Explorer"
- link: "/account_management/rbac/permissions/"
  tag: "Documentation"
  text: "Role-based access control"
---

## Overview

Role Observability shows who can access your PostgreSQL data and how they got that access, without connecting to the database or querying system catalogs yourself. Enable Role Observability with `collect_roles.enabled` in `conf.d/postgres.d/conf.yaml` (off by default). Datadog collects role and privilege information from each monitored instance every 10 minutes and resolves it into a view of effective access. Role Observability explains access through grants, ownership, PUBLIC, inheritance, and role membership.

This page explains how to:

- Turn on role collection in the Agent and confirm that data is being collected
- See which roles can access a table from the Schemas page in Datadog
- Query roles, privileges, and membership relationships through the Datadog API or MCP server
- Investigate who can access a given database, schema, or table

## Requirements

- A PostgreSQL database monitored by [Database Monitoring][3].
- Datadog Agent version 7.86 or later.

## Setup

Role collection is off by default. To turn it on:

1. In `conf.d/postgres.d/conf.yaml`, add `collect_roles` to each instance you want to collect roles from. The instance must have `dbm: true`:

   ```yaml
   init_config:
   instances:
     - dbm: true
       host: localhost
       port: 5432
       username: datadog
       password: 'ENC[datadog_user_database_password]'
       collect_roles:
         enabled: true
   ```

1. Restart the Agent.
1. Confirm that role counts appear in the **Access** column on the [Schemas page][5], or call `GET /access/status` for the instance. See [Using the API](#using-the-api) for more information.

## View and query role and access data

Role Observability data is available on the [Schemas page][5] in Datadog, through the Datadog API, and through the [Datadog MCP server][2].

Role Observability computes answers from the latest role and privilege snapshots that Database Monitoring collected. It evaluates collected permissions, including ownership, PUBLIC, inherited memberships, `SET ROLE`, and supported database `CONNECT` and schema `USAGE` checks. A usable permission does not guarantee that a query succeeds. View dependencies, function bodies and called functions, and row-level security policies are outside this calculation. Missing dependency analysis alone does not make the permission calculation partial.

Role Observability reads collected metadata only: it does not connect to your database, run queries as the role, or change any grant.

### Using the Schemas page

On the [Schemas page][5], the **Access** column shows how many roles have usable permissions on each PostgreSQL table. The column appears when the page is filtered to PostgreSQL, or when it shows all database types and your organization has a PostgreSQL instance. A dash (—) means that the count is unavailable. Hover over the dash to see why.

Click a role count, or open a table and select the **Access** tab, to see:

- Each role that can access the table, with its type, privileges, grant option, and the sources of its access, such as a direct grant, an inherited role, or PUBLIC
- Whether the table is granted to PUBLIC, and with which privileges
- When the privileges were collected

If the table exists on more than one instance, database, or schema, use the **Instance** menu to choose which one to view. Roles whose only access comes from PUBLIC are hidden by default. To include them, select **Show roles with only PUBLIC access**.

### Using the MCP Server

Use the [Datadog MCP server][2] to ask a coding agent who can access your data and why. To add it to your agent, see [Set up the Datadog MCP server][4]. The tools are part of the `dbm` toolset:

<table style="width: 100%;">
  <thead>
    <tr>
      <th style="width: 50%;">Tool</th>
      <th style="width: 50%;">Description</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_role_access_instances</code></td>
      <td>Lists the instances that are sending role and privilege data, with each instance's collection state and the databases it covers. Agents use it to find the instance name when you don't give one, searching by part of the instance name or by a full database name.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role_access_status</code></td>
      <td>Checks whether role and privilege data has been collected and is ready for an instance and database.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_roles</code></td>
      <td>Lists the roles on an instance, with their attributes such as <code>LOGIN</code> and <code>SUPERUSER</code>. Agents use it to translate a role name into the role OID that the other tools take.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role</code></td>
      <td>Gets one role's attributes, direct memberships, and role settings.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_object_access_summaries</code></td>
      <td>Summarizes permissions for many objects at once, such as "which tables are granted to PUBLIC?", with per-object role counts and PUBLIC grants. It takes either a database or table signatures from <code>get_datadog_database_schemas</code>.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_object_access</code></td>
      <td>Answers "who can access this object?" for a table, view, sequence, function, schema, or database, optionally down to one column.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>get_datadog_database_role_access</code></td>
      <td>Answers "what can this role access?" across one logical database, with optional schema, object type, name, and privilege filters.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>explain_datadog_database_access</code></td>
      <td>Answers "why can this role access this object?" by returning the grants that contribute to the access and the membership path behind each one. For audits, it can return the full proof graph instead.</td>
    </tr>
    <tr>
      <td style="white-space: nowrap;"><code>list_datadog_database_default_privileges</code></td>
      <td>Lists the default-privilege rules (<code>ALTER DEFAULT PRIVILEGES</code>) that decide what grants objects created in the future receive.</td>
    </tr>
  </tbody>
</table>

You can ask questions in plain language. For example:

- "Why does `reporting_svc` get `permission denied` on `analytics.daily_revenue`?"
- "Who can read `analytics.daily_revenue` on `orders-db-primary`, and through which role?"
- "Is the `bi_readers` group actually read-only?"
- "Which roles receive access to tables created in the `analytics` schema?"

{{< img src="database_monitoring/database_monitoring_role_observability/role_observability_mcp_example.png" alt="An AI agent answers the question 'What can the bigfoot role access on this instance? And how?' using the Datadog MCP server. It summarizes the role's attributes and membership, and lists its grants in a table that shows each object, privilege, and how access is granted, including write access to order_payment inherited through a chain of roles." >}}

### Using the API

Use the Role Observability API to answer access questions from scripts and automation, such as a scheduled export for a periodic access review. All endpoints are `GET` requests under `/api/unstable/databases/postgres/` and return JSON:API responses. Requests require `filter[database_instance]`, except `/access/instances` and the table-signature mode of `/objects/access/summary`. The instance name is the value shown in Database Monitoring and in the `database_instance` tag. To find available names, call `GET /access/instances`. If you know only a database name, search for it to find the instance that holds it.

The application key must belong to a user or service account with the [**Database Monitoring Read**][1] permission.

| Endpoint | Answers | Additional required filters |
| -------- | ------- | --------------------------- |
| `GET /access/instances` | Which instances are sending role data? | None. Optionally narrow the list with `filter[search]`. |
| `GET /access/status` | Is role data collected and ready? | |
| `GET /roles` | Which roles exist, and which groups do they belong to? | |
| `GET /roles/{role_oid}` | What are this role's attributes, memberships, and members? | |
| `GET /objects/access/summary` | How many roles have permissions on each object? | `filter[table_signatures]`, or `filter[database_instance]` and `filter[database]`. |
| `GET /objects/access` | Who has permissions on this object? | `filter[database]`, `filter[schema]`, `filter[object]`, `filter[object_type]` |
| `GET /roles/{role_oid}/access` | Which permissions does this role have? | `filter[database]` |
| `GET /access/explain` | Why does this role have a permission on this object? | Same as `/objects/access`, plus `filter[role_oid]` |
| `GET /access/explain/proof-graph` | What is the full graph of grants and memberships behind this access? | Same as `/access/explain` |
| `GET /default-privileges` | What grants do newly created objects receive? | `filter[database]` |

#### Find an instance

`GET /access/instances` lists instances with live role data and the databases collected on each one. `filter[search]` matches instances in two ways, both case-insensitive:

- **Instance name:** any part of the name. The instance lists every collected database.
- **Database name:** the full name of a logical database collected on the instance, which finds a shared host that holds many databases. Partial database names do not match. An instance found only by database name lists only that database and sets `databases_filtered: true`.

#### Summarize object permissions

Use `GET /objects/access/summary` to retrieve compact object identities and owners, permission counts, and PUBLIC grants without fetching each role's permission details. Choose one of two request modes:

- **Table signatures:** Pass up to 100 comma-separated values in `filter[table_signatures]`. The response contains one item per requested signature, in request order, including unknown signatures with `state: not_found`. This mode is not paginated and cannot be combined with instance, database, list filters, or pagination parameters. For each signature, the API deterministically chooses the first ready occurrence by instance name, database, schema, and table. `evaluated_on` identifies that location. `coverage.instances_total` counts the distinct instances where the signature appears, and `coverage.instances_collected` counts those with at least one ready occurrence. A table that appears in several schemas or databases on one instance counts once. Counts describe the selected occurrence, not combined access across instances.
- **Objects in a database:** Pass `filter[database_instance]` and `filter[database]`. Optionally narrow the list with an exact `filter[schema]`, `filter[object_type]`, a case-insensitive `filter[search]` substring of `schema.object`, or `filter[granted_to_public]=true` or `false`. `page[size]` defaults to 50 and has a maximum of 100. Response metadata includes the filtered `total_count`, collection timestamps, `dbms_version`, and `next_cursor` when more results are available.

For example, list object summaries in the `billing` schema:

```shell
curl -G "{{< region-param key="dd_api" >}}/api/unstable/databases/postgres/objects/access/summary" \
  -H "DD-API-KEY: <DATADOG_API_KEY>" \
  -H "DD-APPLICATION-KEY: <DATADOG_APP_KEY>" \
  --data-urlencode "filter[database_instance]=orders-db-primary" \
  --data-urlencode "filter[database]=shop" \
  --data-urlencode "filter[schema]=billing" \
  --data-urlencode "page[size]=50"
```

Each summary's JSON:API `attributes` includes its collection `state`: `ready`, `collecting`, `not_collected`, or `not_found`. Ready summaries report `resolution_status` as `complete` or `partial`, and include the privilege collection timestamp when available.

| Summary field | Meaning |
| ------------- | ------- |
| `object` | Object OID, database, schema, name, type, and owner. |
| `role_count` | Distinct roles with at least one supported usable permission, including inherited permissions and access after `SET ROLE`. |
| `public_only_role_count` | Subset of `role_count` whose usable target-object permissions depend entirely on PUBLIC grants. |
| `granted_to_public`, `public_privileges` | Whether PUBLIC has privileges and which ones. Column privileges include the column name. |
| `privileges` | Usable privileges across roles. |
| `blocked_role_count` | Roles with a granted permission blocked by prerequisites, with no usable permission or permission of unknown usability. |

Counts describe collected permissions. Unknown counts are omitted; zero means a known zero. A `complete` result does not evaluate view dependencies, function internals, or row-level security. Each request has a computation limit shared by all of its summaries. When a request reaches it, the remaining summaries are `partial` and omit their counts.

#### Inspect object access and PUBLIC grants

Use `GET /objects/access` to list role permission facts for a specific object. For example, pass `filter[database]=shop`, `filter[schema]=billing`, `filter[object]=invoices`, and `filter[object_type]=table`, along with the instance filter. Use `filter[column]` for a column on a table-like object, or `filter[role_oid]` for a specific role.

The response's `meta.public` summarizes PUBLIC grants for the whole object across all roles, independently of role filters, `filter[column]`, and pagination:

- `granted`, `privileges`, and `is_builtin_default` describe the PUBLIC grant and whether built-in defaults apply.
- `usable_role_count` and `blocked_role_count` count roles with usable or blocked PUBLIC permissions. PUBLIC grants still require applicable database `CONNECT` and schema `USAGE` permissions.
- `blocked_by_gate` breaks blocked roles down by prerequisite. A role counts under a prerequisite only when that prerequisite blocks every path the role has, so a prerequisite that the role gets past through `SET ROLE` is not counted. A role can fail more than one prerequisite, so do not add these counts together.
- `public_only_role_count` counts roles that lose all usable target-object permissions without that object's PUBLIC grants. This comparison preserves database and schema grants, including PUBLIC grants on those prerequisites.

Set `filter[exclude_public_only]=true` to omit roles whose every permission path is a PUBLIC grant, before pagination. The default is `false`. This set differs from `public_only_role_count`: a role with a blocked non-PUBLIC path is kept, even when its only usable permission comes from PUBLIC. Roles that remain retain all their permission facts, including PUBLIC permissions. When classification is incomplete, the API retains roles rather than excluding them and reports the results as `partial`, and unknown counts can be absent. If the object has no PUBLIC grant, the filter has no effect.

#### Inspect roles, memberships, and ownership

`GET /roles` lists instance-wide roles, regardless of `filter[database]`. It returns the groups each role directly belongs to in `group_roles` and the number of distinct direct members in `member_count`. `meta.total_count` is the filtered role count before pagination. `GET /roles/{role_oid}` returns `member_of`, with the group, grantor, admin option, and inheritance and `SET ROLE` options for each membership grant, and reverse `members` with the same details for each member. `member_of` and `members` can contain separate entries for different grantors of the same membership; `group_roles` and `member_count` count each role only once.

Add `filter[database]` to `GET /roles` to request counts for that database:

- `access_object_count`: distinct objects with at least one supported usable permission.
- `owned_object_count`: distinct objects owned by the role.

If privileges for that database are not collected yet, the whole request fails with a `404` or `409` error. To list the roles without counts, remove the database filter.

These counts are omitted without a database filter; they are not totals across all databases. Unknown counts are omitted rather than reported as zero. Ownership and usable permissions are separate: a role can own an object without a usable permission in the collected data.

`GET /roles/{role_oid}/access` supports schema, object type, `filter[object_search]`, and `filter[privilege]` filters. Add `filter[owner_oid]` to filter the role's permission results by object owner. This is not a complete inventory of owned objects: objects without collected permission facts for that role do not appear.

#### Pagination and access results

List and permission endpoints use `page[size]` and the opaque `page[cursor]`. Pass `meta.next_cursor` as `page[cursor]` on the next request, keeping the same filters, until no cursor remains. One request returns a page, not a complete inventory. If the role snapshot changes while you page through `GET /roles`, the API returns a `409` with `stale_cursor`. Restart from the first page. Table-signature summaries are unpaginated.

Object access, role access, and explanation results report access in two modes:

- `without_set_role`, for access the role has directly or through membership
- `via_set_role`, for access after `SET ROLE`

Each mode is one of:

- `usable`
- `blocked` (a grant exists, but a database `CONNECT` or schema `USAGE` check fails)
- `unknown` (the collected data cannot prove it either way)
- `not_applicable` (no authorization path applies in this execution mode)

Results include representative paths, rather than every possible path. Do not infer that a role depends only on PUBLIC from one representative path. Use the PUBLIC summary or exclusion filter for that classification. `GET /access/explain` accepts `filter[privilege]` and, for table-like objects, `filter[column]`. `GET /default-privileges` also accepts `filter[privilege]`.

For permission and explanation endpoints, `meta.resolution_status: partial` and `meta.warnings` identify incomplete results. Object summaries report `resolution_status` per item instead. Incomplete collection, unresolved authorization references, or computation and scan limits can produce partial results. An empty partial result does not prove that nobody has access. A `404` with `role_data_not_collected` means that no role data has been collected for the instance, and `role_privilege_data_not_collected` means that no privileges have been collected for the database. A `409` with `role_snapshot_incomplete` or `role_privilege_snapshot_incomplete` means that the first collection is still in progress. In each case, check `/access/status`. A `404` with `database_instance_not_found` means no instance has that exact name; search `GET /access/instances` by part of the instance name or by the full database name to find it.

## Limitations

Role Observability answers questions about who can access your PostgreSQL data. It does not cover other engines, row-filtering policies, or data sensitivity.

- **PostgreSQL only.** Other database engines are not covered.
- **Roles are instance-scoped; permissions are database-scoped.** Counts and permission details describe one monitored database. Table-signature summaries select one collected occurrence, rather than comparing or combining permissions across instances.
- **Data refreshes every 10 minutes.** Role and privilege changes made between refresh cycles are not visible until the next one.
- **Permission analysis does not evaluate query execution.** View dependencies, function bodies and called functions, and row-level security policies defined with `CREATE POLICY` are not evaluated. Usable permissions and object counts do not guarantee runtime access to underlying data.
- **No data sensitivity classification.** Role Observability shows access to database objects. It does not describe the sensitivity of the data those objects contain. Pair it with a data classification tool to identify who can read sensitive columns or tables.
- **API endpoints may change.** The Role Observability endpoints are under `/api/unstable`, so endpoint shapes, parameter names, and response formats can change.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /account_management/rbac/permissions/#database-monitoring
[2]: /mcp_server/
[3]: /database_monitoring/
[4]: /mcp_server/setup/
[5]: https://app.datadoghq.com/databases/schemas
