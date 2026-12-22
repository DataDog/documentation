The queries of a {{ .Get "source" }} source run in parallel, each on its own schedule, and share one pool of database connections:

- By default, the pool has one connection per query, up to 50 connections.
- To limit the load on your database, set the <span class="ui">Max connections</span> field to a value from 1 to 50. See the [Setup](#setup) section for more information.
- If more queries run at the same time than there are connections, a query waits up to 5 minutes (the query timeout) for a free connection.
- A {{ .Get "source" }} source can run up to 1,000 queries.
