
export interface QueryResult {
  columns: string[];
  values: unknown[][];
}

export interface DatabaseLike {
  //method that sends an sql statement to the database and executes it
  //retrieves values from SQL
  //need params for values that the sql string contains

  exec(sql: string, params?: unknown[]): QueryResult[];
}

export interface TableColumn {
  name: string;
  type: string;
  notnull: number | boolean;
  dflt: string | number | boolean | null;
  pk: number | boolean;
}

export function runQuery(db: DatabaseLike, sql: string, params: unknown[] = []): QueryResult {
  const results: QueryResult[] = db.exec(sql, params);

  if (results.length === 0) {
    return { columns: [], values: [] };
  }

  return results[0];
}

export function getTables(db: DatabaseLike): string[] {
  const result = runQuery(db, "SELECT name FROM sqlite_master WHERE type='table'");
  const names: string[] = [];

  for (const row of result.values) {
    names.push(row[0] as string);
  }

  return names;
}

export function getSchema(db: DatabaseLike, table: string): TableColumn[] {
  //escape special characters in the table name
  const safeTable = table.replace(/"/g, '""');

  //get information about the columns in the selected table
  const result = runQuery(db, `PRAGMA table_info("${safeTable}")`);

  const columns: TableColumn[] = [];

  for (const row of result.values) {
    columns.push({
      name: row[1] as string,
      type: row[2] as string,
      notnull: row[3] as number | boolean,
      dflt: row[4] as string | number | boolean | null,
      pk: row[5] as number | boolean,
    });
  }

  return columns;
}

export function constraintsOf(col: TableColumn): string {
  let text = "";

  if (col.pk) {
    text = text + "PRIMARY KEY ";
  }
  if (col.notnull) {
    text = text + "NOT NULL ";
  }
  if (col.dflt !== null) {
    text = text + "DEFAULT " + col.dflt;
  }

  return text;
}
