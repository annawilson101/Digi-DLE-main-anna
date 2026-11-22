import { useState, type ReactElement } from "react";
import { runQuery } from "./databaseutil";
import { ResultTable } from "./tables";


interface QueryColumn {
  name: string;
}

type QueryTableResult = {
  columns: string[];
  values: Array<Array<string | number | boolean | null>>;
};

interface QueryBuilderprops {
  db: Parameters<typeof runQuery>[0];
  table: string;
  columns: QueryColumn[];
}

export function QueryBuilder(props: QueryBuilderprops) {
  const db = props.db;
  const table = props.table;
  const columns = props.columns;

  //States for each block
  const [selectedCols, setSelectedCols] = useState<string[]>([]);
  const [whereCol, setWhereCol] = useState("");
  const [operator, setOperator] = useState("=");
  const [value, setValue] = useState("");
  const [orderCol, setOrderCol] = useState("");
  const [direction, setDirection] = useState("ASC");
  const [result, setResult] = useState<QueryTableResult | null>(null);
  const [error, setError] = useState("");

  //building the SQL text from the blocks
  let sql = "SELECT ";
  if (selectedCols.length === 0) {
    sql = sql + "*";
  } else {
    sql = sql + selectedCols.join(", ");
  }
  sql = sql + " FROM " + table;

  const params: string[] = [];
  if (whereCol !== "" && value !== "") {
    sql = sql + " WHERE " + whereCol + " " + operator + " ?";
    params.push(value); // the ? above gets replaced by this value safely
  }

  if (orderCol !== "") {
    sql = sql + " ORDER BY " + orderCol + " " + direction;
  }

  // Tick or untick a column in the SELECT block
  function toggleColumn(name: string): void {
    if (selectedCols.includes(name)) {
      const newList: string[] = [];
      for (const c of selectedCols) {
        if (c !== name) {
          newList.push(c);
        }
      }
      setSelectedCols(newList);
    } else {
      setSelectedCols(selectedCols.concat([name]));
    }
  }

  function handleRun() {
    try {
      const queryResult = runQuery(db, sql, params);
      setResult({
        columns: queryResult.columns,
        values: queryResult.values.map((row) =>
          row.map((cell) => {
            if (
              cell === null ||
              typeof cell === "string" ||
              typeof cell === "number" ||
              typeof cell === "boolean"
            ) {
              return cell;
            }
            return String(cell);
          }),
        ),
      });
      setError("");
    } catch (e) {
      setError(String(e));
    }
  }

  // Checkboxes for SELECT, and dropdown options for WHERE / ORDER BY
  const checkboxes: ReactElement[] = [];
  const columnOptions: ReactElement[] = [];
  for (const c of columns) {
    checkboxes.push(
      <label key={c.name} style={{ marginRight: 8 }}>
        <input
          type="checkbox"
          checked={selectedCols.includes(c.name)}
          onChange={() => toggleColumn(c.name)}
        />
        {c.name}
      </label>
    );
    columnOptions.push(
      <option key={c.name} value={c.name}>
        {c.name}
      </option>
    );
  }

  const boxStyle = { border: "1px solid #ccc", padding: 8, marginBottom: 8, fontSize: 12 };

  return (
    <div>
      <div style={boxStyle}>
        <strong>SELECT</strong> {checkboxes}
      </div>

      <div style={boxStyle}>
        <strong>FROM</strong> {table}
      </div>

      <div style={boxStyle}>
        <strong>WHERE</strong>{" "}
        <select value={whereCol} onChange={(e) => setWhereCol(e.target.value)}>
          <option value="">(none)</option>
          {columnOptions}
        </select>{" "}
        <select value={operator} onChange={(e) => setOperator(e.target.value)}>
          <option>=</option>
          <option>!=</option>
          <option>&gt;</option>
          <option>&lt;</option>
          <option>LIKE</option>
        </select>{" "}
        <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="value" />
      </div>

      <div style={boxStyle}>
        <strong>ORDER BY</strong>{" "}
        <select value={orderCol} onChange={(e) => setOrderCol(e.target.value)}>
          <option value="">(none)</option>
          {columnOptions}
        </select>{" "}
        <select value={direction} onChange={(e) => setDirection(e.target.value)}>
          <option>ASC</option>
          <option>DESC</option>
        </select>
      </div>

      <pre style={{ background: "#f5f5f5", padding: 8, fontSize: 11 }}>{sql}</pre>
      <button onClick={handleRun}>Run query</button>

      {error !== "" && <p style={{ color: "red", fontSize: 12 }}>{error}</p>}
      {result !== null && <ResultTable result={result} />}
    </div>
  );
}