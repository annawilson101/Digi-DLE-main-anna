
import { useState } from "react";
import type { DatabaseLike, TableColumn } from "./databaseutil";
import { runQuery } from "./databaseutil";

export function EditableTable(props: {
  db: DatabaseLike;
  table: string;
  columns: TableColumn[];
  records: {
    columns: string[];
    values: unknown[][];
  };
  onRefresh: () => void;
}) {
  const { db, table, columns, records, onRefresh } = props;

  //stores which row is currently being edited
  const [editingRow, setEditingRow] = useState<number | null>(null);

  //stores the values being edited before they are saved
  const [editedValues, setEditedValues] = useState<unknown[]>([]);

  //stores whether the user is adding a new record
  const [adding, setAdding] = useState(false);

  //stores the values for a new record
  const [newValues, setNewValues] = useState<unknown[]>([]);

  //get the primary key columns for the selected table
  const primaryKeys = columns.filter((column) => Number(column.pk) > 0);

  //escape special characters in table and column names
  function escapeName(name: string) {
    return `"${name.replace(/"/g, '""')}"`;
  }

  //start editing a particular row
  function startEditing(rowIndex: number) {
    setEditingRow(rowIndex);
    setEditedValues([...records.values[rowIndex]]);
    setAdding(false);
  }

  //update one of the values being edited
  function updateValue(index: number, value: string) {
    const updated = [...editedValues];
    updated[index] = value;
    setEditedValues(updated);
  }

  //update one of the values in a new record
  function updateNewValue(index: number, value: string) {
    const updated = [...newValues];
    updated[index] = value;
    setNewValues(updated);
  }

  //cancel editing and discard temporary changes
  function cancelEditing() {
    setEditingRow(null);
    setEditedValues([]);
  }

  //convert an input value into the appropriate value for SQLite
  function convertValue(value: unknown, column: TableColumn): unknown {
    //empty input becomes NULL
    if (value === "") {
      return null;
    }

    //convert numeric column values into numbers
    if (
      column.type.toUpperCase().includes("INT") ||
      column.type.toUpperCase().includes("REAL") ||
      column.type.toUpperCase().includes("FLOAT") ||
      column.type.toUpperCase().includes("DOUBLE") ||
      column.type.toUpperCase().includes("NUMERIC") ||
      column.type.toUpperCase().includes("DECIMAL")
    ) {
      const numberValue = Number(value);

      if (!Number.isFinite(numberValue)) {
        throw new Error(`Please enter a valid number for ${column.name}.`);
      }

      return numberValue;
    }

    return value;
  }

  //save the changes made to an existing record
  function saveChanges() {
    try {
      if (editingRow === null) return;

      if (primaryKeys.length === 0) {
        throw new Error("This table does not contain primary key");
      }

      const originalRow = records.values[editingRow];

      //find the position of each primary key column
      const keyIndexes = primaryKeys.map((key) =>
        records.columns.indexOf(key.name)
      );

      if (keyIndexes.some((index) => index === -1)) {
        throw new Error("Could not find the primary key in the records");
      }

      //get the original primary key values before editing
      const keyValues = keyIndexes.map((index) => originalRow[index]);

      //build the set part of the SQL statement
      const setColumns = records.columns.map((name) => escapeName(name));

      //build the where part using the original primary key values
      const whereColumns = primaryKeys.map(
        (key) => `${escapeName(key.name)} IS ?`
      );

      const sql = `
        UPDATE ${escapeName(table)}
        SET ${setColumns.map((name) => `${name} = ?`).join(", ")}
        WHERE ${whereColumns.join(" AND ")}
      `;

      //convert edited values using their column types
      const convertedValues = records.columns.map((name, index) => {
        const column = columns.find((c) => c.name === name);

        if (!column) {
          throw new Error(`Column ${name} was not found.`);
        }

        return convertValue(editedValues[index], column);
      });

      //execute the update using the original primary key values
      db.exec(sql, [...convertedValues, ...keyValues]);

      setEditingRow(null);
      setEditedValues([]);

      //reload the records to show the saved changes
      onRefresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Could not save changes");
    }
  }

  //add a new record to the selected table
  function addRecord() {
    try {
      //find columns that need a value
      const insertColumns = columns.filter((column) => {
        return newValues[records.columns.indexOf(column.name)] !== undefined;
      });

      //check that required columns have values
      for (const column of columns) {
        const index = records.columns.indexOf(column.name);

        if (
          column.notnull &&
          !column.pk &&
          column.dflt === null &&
          (newValues[index] === undefined || newValues[index] === "")
        ) {
          throw new Error(`${column.name} is required.`);
        }
      }

      //prepare the column names and values for the insert statement
      const names = insertColumns.map((column) => escapeName(column.name));

      const values = insertColumns.map((column) => {
        const index = records.columns.indexOf(column.name);
        return convertValue(newValues[index], column);
      });

      //if no columns were supplied, generate default values
      if (names.length === 0) {
        db.exec(`INSERT INTO ${escapeName(table)} DEFAULT VALUES`);
      } else {
        const sql = `
          INSERT INTO ${escapeName(table)}
          (${names.join(", ")})
          VALUES (${names.map(() => "?").join(", ")})
        `;

        db.exec(sql, values);
      }

      setAdding(false);
      setNewValues([]);

      //reload the records to show the new record
      onRefresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Could not add record.");
    }
  }

  //delete a selected record
  function deleteRecord(rowIndex: number) {
    try {
      if (primaryKeys.length === 0) {
        throw new Error("This table has no primary key, so a record cannot be safely identified for deletion.");
      }

      const row = records.values[rowIndex];

      //find the original primary key values
      const keyIndexes = primaryKeys.map((key) =>
        records.columns.indexOf(key.name)
      );

      const keyValues = keyIndexes.map((index) => row[index]);

      //build a DELETE statement using the primary key
      const whereColumns = primaryKeys.map(
        (key) => `${escapeName(key.name)} IS ?`
      );

      const sql = `
        DELETE FROM ${escapeName(table)}
        WHERE ${whereColumns.join(" AND ")}
      `;

      if (window.confirm("Are you sure you want to delete this record?")) {
        db.exec(sql, keyValues);
        onRefresh();
      }
    } catch (error) {
      alert(error instanceof Error ? error.message : "Could not delete record.");
    }
  }

  //show this if the selected table has no records yet
  const emptyTable = records.columns.length === 0;

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>

      {/*Add Record button*/}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}>
        <button
          onClick={() => {
            setAdding(true);
            setEditingRow(null);
            setNewValues([]);
          }}
          disabled={adding || editingRow !== null}
        >
          + Add Record
        </button>
      </div>

      {emptyTable ? (
        <p style={{ fontSize: 12 }}>
          This table has no records or columns to display.
        </p>
      ) : (

        <table style={{ borderCollapse: "collapse", width: "100%" }}>

          {/*Table headings*/}
          <thead>
            <tr>
              {records.columns.map((name) => (
                <th
                  key={name}
                  style={{
                    border: "1px solid #ddd",
                    padding: "6px 8px",
                    fontSize: 11,
                    textAlign: "left",
                    background: "#f5f5f5",
                  }}
                >
                  {name}
                </th>
              ))}

              <th style={{
                border: "1px solid #ddd",
                padding: "6px 8px",
                fontSize: 11,
                background: "#f5f5f5",
              }}>
                Actions
              </th>
            </tr>
          </thead>

          <tbody>

            {/*New record row*/}
            {adding && (
              <tr>
                {records.columns.map((name, index) => {
                  const column = columns.find((c) => c.name === name);

                  return (
                    <td key={name} style={{ padding: 4, border: "1px solid #ddd" }}>
                      <input
                        style={{ width: "100%", boxSizing: "border-box", fontSize: 11 }}
                        placeholder={column?.dflt !== null ? String(column?.dflt ?? "") : "Value"}
                        value={newValues[index] === undefined ? "" : String(newValues[index])}
                        onChange={(e) => updateNewValue(index, e.target.value)}
                      />
                    </td>
                  );
                })}

                <td style={{ border: "1px solid #ddd", padding: 4 }}>
                  <button onClick={addRecord}>Save</button>
                  <button onClick={() => {
                    setAdding(false);
                    setNewValues([]);
                  }}>
                    Cancel
                  </button>
                </td>
              </tr>
            )}

            {/*Existing record rows*/}
            {records.values.map((row, rowIndex) => (
              <tr key={rowIndex}>

                {row.map((value, columnIndex) => (
                  <td
                    key={columnIndex}
                    style={{
                      border: "1px solid #ddd",
                      padding: 4,
                      fontSize: 11,
                    }}
                  >
                    {editingRow === rowIndex ? (

                      //show an input when this row is being edited
                      <input
                        style={{ width: "100%", boxSizing: "border-box", fontSize: 11 }}
                        value={editedValues[columnIndex] === null ? "" : String(editedValues[columnIndex] ?? "")}
                        onChange={(e) => updateValue(columnIndex, e.target.value)}
                      />

                    ) : (

                      //otherwise display the original value
                      value === null ? "NULL" : String(value)

                    )}
                  </td>
                ))}

                <td style={{ border: "1px solid #ddd", padding: 4, whiteSpace: "nowrap" }}>

                  {editingRow === rowIndex ? (
                    <>
                      <button onClick={saveChanges}>Save</button>
                      <button onClick={cancelEditing}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button
                        disabled={adding || editingRow !== null}
                        onClick={() => startEditing(rowIndex)}
                      >
                        Edit
                      </button>

                      <button
                        disabled={adding || editingRow !== null}
                        onClick={() => deleteRecord(rowIndex)}
                      >
                        Delete
                      </button>
                    </>
                  )}

                </td>
              </tr>
            ))}

          </tbody>
        </table>
      )}
    </div>
  );
}
