The Worker can run two kinds of queries:

- **Batch queries**: The Worker executes the same database query each time and returns all the results specified. This option does not keep track of the rows you queried previously. An example use case is if you wanted to pull the same table of monthly financial statements from a database.
- **Incremental queries**: The Worker tracks which rows of data have already been pulled. The Worker uses an [incremental column](#incremental-columns) and the [checkpoint value](#checkpoint-values) to determine the latest set of data to pull.
