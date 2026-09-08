# A small data and SQL bridge before durable storage

**Use later, after Stage 2.** Your first sessions should focus on [reading C#](../foundations/01-csharp-in-this-repo.md) and [basic tests](../foundations/02-debugging-and-first-test.md). This bridge prepares you for a durable-storage capstone by practicing rows, relationships, query results, constraints, and transactions on a tiny dataset.

This is a **fictional SQLite 3 scratch exercise**, separate from GlobeHire. It does not add a database or durable adapter to the application. The schema intentionally omits most workforce-plan fields and cannot store the actual domain aggregate correctly. Integer cents avoid decimal arithmetic in these examples; all compensation is USD for this exercise, with no tax or payroll claim.

Use a fresh disposable SQLite database or an in-memory SQLite session. If the SQLite CLI is already installed, `sqlite3 :memory:` creates a temporary session. Otherwise use a local SQLite-capable editor; use only the fictional fixture below. Copy each numbered block into the same session in order. Predict rows before executing. The expected results are the worked checks, not an implementation to memorize. Never run scratch schema exercises against application or personal data.

## 1. Read a row before writing a query

A table describes one kind of record. A primary key identifies one row. A foreign key requires a related row to exist. The `plans.client_id` column points to `clients.client_id`; this is a one-client-to-many-plans relationship. Explicitly enable SQLite foreign-key enforcement for the connection before transactions. [SQLite foreign keys](https://www.sqlite.org/foreignkeys.html).

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE clients (
    client_id TEXT NOT NULL PRIMARY KEY,
    display_name TEXT NOT NULL
);

CREATE TABLE plans (
    plan_id TEXT NOT NULL PRIMARY KEY,
    client_id TEXT NOT NULL REFERENCES clients(client_id),
    request_key TEXT NOT NULL,
    country_code TEXT NOT NULL,
    annual_cents INTEGER NOT NULL CHECK (annual_cents > 0),
    approved_at TEXT NULL,
    UNIQUE (client_id, request_key)
);

INSERT INTO clients VALUES
    ('A', 'Acorn Demo'), ('B', 'Birch Demo'), ('C', 'Cedar Demo');

INSERT INTO plans VALUES
    ('p1', 'A', 'request-1', 'US', 12000000, '2026-01-10'),
    ('p2', 'A', 'request-2', 'GB',  9000000, NULL),
    ('p3', 'B', 'request-1', 'US', 10000000, NULL);
```

**Predict:** how many clients? How many plans belong to A? Is B allowed to use `request-1`? **Check:** three clients; two A plans; yes, uniqueness covers the pair `(client_id, request_key)`. C has no plans. A primary key is not authorization: callers must still be restricted to their own client scope.

**Constraint experiment:** in a separate attempted statement, insert a row for nonexistent client Z and observe a foreign-key rejection. Then try a new plan ID with A's `request-1` and observe a uniqueness rejection. These intentionally failing statements are optional experiments, not part of the successful fixture block. Verify counts remain three after each failure.

## 2. Filter and order concrete rows

**Question:** which plans does A own, largest compensation first? Predict `p1`, then `p2`. Filtering by client is required even when an ID is supplied elsewhere. Stable tie-breaking makes output reviewable.

```sql
SELECT plan_id, annual_cents
FROM plans
WHERE client_id = 'A'
ORDER BY annual_cents DESC, plan_id ASC;
```

**Check:** `p1 | 12000000`, then `p2 | 9000000`. The fixture uses literal client A for readability. Application code should bind request values as parameters through its chosen driver, never concatenate them into SQL. A bound parameter still needs a trusted client identity; it is not an authorization mechanism.

## 3. JOIN means combining matching rows

**Question:** show each plan with its client's display name. `ON` defines how rows correspond. Predict three result rows, not nine.

```sql
SELECT p.plan_id, c.display_name
FROM plans AS p
JOIN clients AS c ON c.client_id = p.client_id
ORDER BY p.plan_id;
```

**Check:** `p1 | Acorn Demo`, `p2 | Acorn Demo`, `p3 | Birch Demo`. C is absent because this inner join requires a matching plan. Removing the match condition produces nine combinations on this fixture; most do not represent a relationship. Joins combine matching records rather than “looking up a field once.” [SQLite SELECT and joins](https://www.sqlite.org/lang_select.html).

## 4. GROUP BY and the zero-row trap

**Question:** count plans for every client, including C. Before executing, sketch the rows produced by the left join. C has one placeholder row with null plan columns.

```sql
SELECT c.client_id,
       COUNT(p.plan_id) AS plan_count,
       COALESCE(SUM(p.annual_cents), 0) AS total_annual_cents
FROM clients AS c
LEFT JOIN plans AS p ON p.client_id = c.client_id
GROUP BY c.client_id
ORDER BY c.client_id;
```

**Check:** A → `2 | 21000000`; B → `1 | 10000000`; C → `0 | 0`. `COUNT(p.plan_id)` counts non-null values; `COUNT(*)` would count C's placeholder as one. `COALESCE` supplies zero where the sum is null. These sums are meaningful here only because the fictional fixture fixes one currency. Real multi-currency data must retain and group by currency or use an explicitly defined conversion policy. [SQLite aggregate functions](https://www.sqlite.org/lang_aggfunc.html), [SQLite core functions](https://www.sqlite.org/lang_corefunc.html).

**Independent variation:** show only clients with at least two plans. Decide whether to filter groups with `HAVING` or individual source rows with `WHERE`. Expected client: A. Explain why the condition belongs after grouping.

## 5. NULL is missing information

**Question:** which plans have no approval date? Write your answer before running.

```sql
SELECT plan_id
FROM plans
WHERE approved_at IS NULL
ORDER BY plan_id;
```

**Check:** `p2`, `p3`. Try `approved_at = NULL` separately: it returns no rows here. A comparison to missing information is not true, and `WHERE` keeps true predicates. Use `IS NULL` for this question. A missing date does not automatically mean rejected; “not approved yet” is only this exercise's chosen interpretation. [SQLite expressions and NULL](https://www.sqlite.org/lang_expr.html).

**Outer-join variation:** count unapproved plans for every client. Predict A=1, B=1, C=0. Put the approval predicate in the join condition so a client with no qualifying plan remains present; count the non-null plan ID. After the transfer fixture below, verify a client with only approved plans still appears with zero. Explain why filtering joined rows later may lose such clients.

## 6. An index supports a particular access pattern

**Question:** what access path is available when filtering one client's plans by country? Compare the explanation before and after this index. Existing unique constraints may already supply indexes; a table need not start unindexed.

```sql
EXPLAIN QUERY PLAN
SELECT plan_id FROM plans
WHERE client_id = 'A' AND country_code = 'US';

CREATE INDEX plans_by_client_country ON plans(client_id, country_code);

EXPLAIN QUERY PLAN
SELECT plan_id FROM plans
WHERE client_id = 'A' AND country_code = 'US';

SELECT plan_id FROM plans
WHERE client_id = 'A' AND country_code = 'US';
```

**Check:** the two `EXPLAIN QUERY PLAN` statements return information about access paths; they do not return the plan IDs themselves. The final ordinary `SELECT` returns `p1`. Inspect whether the second explanation names `plans_by_client_country` and which conditions it uses. Do not assert exact explanation text or a speedup: plan details can change and three rows are too few for useful timing. The index also costs storage and maintenance on writes. Record an access-path observation, then propose a representative larger workload if claiming performance. [SQLite EXPLAIN QUERY PLAN](https://www.sqlite.org/eqp.html).

## 7. A transaction groups changes into one decision

**Question:** an operation creates a client and its first plan. What should remain if it is canceled between the two writes? This exercise requires both or neither.

```sql
BEGIN;
INSERT INTO clients VALUES ('D', 'Dogwood Demo');
INSERT INTO plans VALUES ('p4', 'D', 'request-1', 'US', 8000000, NULL);
ROLLBACK;

SELECT COUNT(*) AS remaining_clients FROM clients WHERE client_id = 'D';
SELECT COUNT(*) AS remaining_plans FROM plans WHERE plan_id = 'p4';
```

**Check:** both counts are zero. Repeat the two inserts in a new transaction with `COMMIT` instead; both should remain. A failed statement is not a safe reason to assume every earlier statement in the transaction was rolled back. Application error handling must deliberately complete or roll back the transaction according to the driver's behavior. This single-session example demonstrates explicit rollback, not multi-writer isolation or crash recovery. [SQLite transactions](https://www.sqlite.org/lang_transaction.html).

**Connect to GlobeHire:** the current [in-memory adapter](../../src/GlobeHire.Infrastructure/WorkforcePlans/InMemoryWorkforcePlanRepository.cs) updates a plan dictionary and an idempotency dictionary inside one lock. A future durable implementation must preserve the corresponding stored relationship through database constraints and an actual transaction as appropriate to its schema. This scratch table puts client/key uniqueness in the plan row; a separate request-key table is another design with different atomicity questions. Neither shape alone answers conflicting-payload replay semantics.

## Exit gate and transfer

Without the worked queries, produce: A's ordered plans; a joined client name per plan; every client's count including zero; unapproved plans; an explanation of the composite unique constraint; an observed query-plan comparison; and the rollback result. For each query, explain the input rows and expected output before running.

Then start a fresh fixture, change p2 to approved, and add one unapproved plan for C. Independently answer: Which clients now have zero unapproved plans? What are total plan counts per client? Can B reuse A's key, and can A reuse its own? **Worked checks for the changed fixture:** A has zero unapproved plans; total counts A=2, B=1, C=1; B may use a key only if B has not already used that key; A may not reuse an existing A key for a second row. Notice B already has `request-1` in the fixture.

If JOIN output is wrong, draw the row pairs. If counts are wrong, inspect rows before grouping. If NULL handling is wrong, distinguish “no related row” from “related row with missing value.” If transaction behavior is wrong, check that the statements used the same connection and an explicit transaction. Repeat one new variation before starting [capstone A](capstone.md).

Keep the SQL, expected/observed rows, one corrected misconception, and the command/tool used. This establishes a prerequisite; provider-specific migrations, aggregate reconstruction, retries, concurrency, and restart recovery still require their own implementation and evidence.
