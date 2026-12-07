
import React, { useState } from "react";
import "./CreateTable.css";

// Types of data that users can select
type ColumnType = "INTEGER" | "TEXT" | "REAL" | "BLOB";

interface Column {
  id: number;
  name: string;
  type: ColumnType;
  primaryKey: boolean;
  notNull: boolean;
}

interface CreateTableProps {
  db: {
    exec: (sql: string, params?: unknown[]) => any;
  };
  onTableCreated: (tableName: string) => void;
  onCancel: () => void;
}

const CreateTable: React.FC<CreateTableProps> = ({
  db,
  onTableCreated,
  onCancel
}) => {

  // Table name
  const [tableName, setTableName] = useState("");

  // Default column before editing
  const [columns, setColumns] = useState<Column[]>([
    {
      id: 1,
      name: "id",
      type: "INTEGER",
      primaryKey: true,
      notNull: false
    }
  ]);

  const [error, setError] = useState("");

  // Add a new column
  const addColumn = () => {
    setColumns([
      ...columns,
      {
        id: Date.now(),
        name: "",
        type: "TEXT",
        primaryKey: false,
        notNull: false
      }
    ]);
  };

  // Remove a column
  const removeColumn = (id: number) => {
    setColumns(columns.filter(column => column.id !== id));
  };

  // Update a column property
  const updateColumn = (
    id: number,
    property: keyof Column,
    value: string | boolean
  ) => {
    setColumns(columns.map(column =>
      column.id === id
        ? { ...column, [property]: value }
        : column
    ));
  };

  // Create the table
  const createTable = () => {

    setError("");

    // Validate table name
    if (!tableName.trim()) {
      setError("Please enter a table name.");
      return;
    }

    // Validate columns - ensure they are > 0
    if (columns.length === 0) {
      setError("Please add at least one column.");
      return;
    }

    // Check for empty column names - throw error if so
    if (columns.some(column => !column.name.trim())) {
      setError("All columns must have a name.");
      return;
    }

    // Check for duplicate column names
    const columnNames = columns.map(column =>
      column.name.trim().toLowerCase()
    );

    if (new Set(columnNames).size !== columnNames.length) {
      setError("Column names must be unique.");
      return;
    }

    // table identifiers - handles "" marks for unquotated names
    const quoteIdentifier = (name: string) =>
      `"${name.replace(/"/g, '""')}"`;

    // Construct the columns
    const columnDefinitions = columns.map(column => {

      let definition =
        `${quoteIdentifier(column.name.trim())} ${column.type}`;

      if (column.primaryKey) {
        definition += " PRIMARY KEY";

        if (column.type === "INTEGER") {
          definition += " AUTOINCREMENT";
        }
      }

      if (column.notNull && !column.primaryKey) {
        definition += " NOT NULL";
      }

      return definition;

    });

    // Construct the create table statement
    const sql = `
      CREATE TABLE ${quoteIdentifier(tableName.trim())} (
        ${columnDefinitions.join(", ")}
      )
    `;

    try {

      // Execute SQL statement
      db.exec(sql);

      // Notify parent component
      onTableCreated(tableName.trim());

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create table."
      );
    }
  };

  return (
    <div className="create-table-overlay">

      <div className="create-table-container">

        <div className="create-table-header">
          <div>
            <h2>Create New Table</h2>
            <p>Define your table and its columns.</p>
          </div>

          <button
            className="close-button"
            onClick={onCancel}
          >
            ×
          </button>
        </div>

        {/* Table name */}
        <div className="table-name-section">
          <label>Table name</label>

          <input
            type="text"
            placeholder="e.g. students"
            value={tableName}
            onChange={e => setTableName(e.target.value)}
          />
        </div>

        {/* Column section */}
        <div className="columns-section">

          <div className="columns-heading">
            <h3>Columns</h3>

            <button
              className="add-column-button"
              onClick={addColumn}
            >
              + Add column
            </button>
          </div>

          {/* Column headings */}
          <div className="column-labels">
            <span>Column name</span>
            <span>Data type</span>
            <span>Constraints</span>
            <span></span>
          </div>

          {/* Column rows */}
          {columns.map((column, index) => (

            <div className="column-row" key={column.id}>

              <input
                type="text"
                placeholder="Column name"
                value={column.name}
                onChange={e =>
                  updateColumn(column.id, "name", e.target.value)
                }
              />

              <select
                value={column.type}
                onChange={e =>
                  updateColumn(
                    column.id,
                    "type",
                    e.target.value as ColumnType
                  )
                }
              >
                <option value="INTEGER">INTEGER</option>
                <option value="TEXT">TEXT</option>
                <option value="REAL">REAL</option>
                <option value="BLOB">BLOB</option>
              </select>

              <div className="constraints">

                <label>
                  <input
                    type="checkbox"
                    checked={column.primaryKey}
                    onChange={e =>
                      updateColumn(
                        column.id,
                        "primaryKey",
                        e.target.checked
                      )
                    }
                  />
                  PK
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={column.notNull}
                    onChange={e =>
                      updateColumn(
                        column.id,
                        "notNull",
                        e.target.checked
                      )
                    }
                  />
                  NN
                </label>

              </div>

              <button
                className="remove-column-button"
                onClick={() => removeColumn(column.id)}
                title="Remove column"
              >
                ×
              </button>

            </div>

          ))}

        </div>

        {/* Error message */}
        {error && (
          <p className="create-table-error">
            {error}
          </p>
        )}

        {/* Footer buttons */}
        <div className="create-table-footer">

          <button
            className="cancel-button"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            className="create-button"
            onClick={createTable}
          >
            Create table
          </button>

        </div>

      </div>

    </div>
  );
};

export default CreateTable;
