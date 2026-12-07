
import { useEffect, useState } from "react";
import { useDatabase } from "./database";
import { constraintsOf, getSchema, getTables, runQuery } from "./databaseutil";
import type { DatabaseLike } from "./databaseutil";
import { ResultTable } from "./tables";
import { QueryBuilder } from "./querybuilder";
import { EditableTable } from "./editabletable";
//import CreateTable from "./CreateTable.css";
import CreateTable from "./createtable.tsx";

export function DatabaseDrawer() {
  //the sqlite database, null until it finishes loading
  // this calls the useDatabase() function in database to set up the database
  const db = useDatabase();

  const [showCreateTable, setShowCreateTable] = useState(false);

  //array of table names, like ["students", "courses"]
  //the function is setTables, the information that the function takes/changes is tables
  //the usestate is a empty array of type string
  const [tables, setTables] = useState<string[]>([]);

  //the table that's currently clicked, null if none yet
  //stores the current selected name, this is either a string or null, setSelected is what we use to update selected
  const [selected, setSelected] = useState<string | null>(null);

  //column info for the selected table (name, type, etc)
  //the function is setSchema that takes/changes the value of schema, the use state is any empty array and can take type 'any'
  const [schema, setSchema] = useState<any[]>([]);

  //rows for the records preview
  //setRecords is the function that uses/changes the records value, its use state
  //is an empty columns array and values array, where columns can be a string array,
  //values can be any, not sure what [][] means
  const [records, setRecords] = useState<{ columns: string[]; values: any[][] }>({
    columns: [],
    values: [],
  });

  //which tab heading is active, Tables or Query
  // set initial to Tables
  const [tab, setTab] = useState("Tables");

  const [newTab, setNewTab] = useState(null);

  //stores the foreign key relationships between tables
  const [relationships, setRelationships] = useState<any[][]>([]);

  //keeps track of when records need to be reloaded after editing
  const [recordsRefresh, setRecordsRefresh] = useState(0);

  // runs when the database finishes loading, grabs all the table names
  useEffect(() => {
    //if the database hasn't loaded yet, try again later
    if (!db) return;

    //the "as Parameters<...>" bit is a TypeScript type cast of the getTables function
    //so this calls getTables and passing the db connection,
    //what is typeof getTables hot
    const names = getTables(db as Parameters<typeof getTables>[0]);

    //this returns a string array that setTables uses to update tables to this value
    setTables(names);

    //check if at least one table exists and select the first one automatically
    if (names.length > 0) {
      setSelected(names[0]);
    }
  }, [db]);

  //runs whenever you click a different table or records need refreshing, loads its schema and rows
  useEffect(() => {
    // need both a database OR selected table first
    if (!db || !selected) return;

    //same type cast as above, just saved so I don't type it twice
    const databaseLike = db as Parameters<typeof getSchema>[0];

    //column info for the schema grid
    setSchema(getSchema(databaseLike, selected));

    //first 50 rows for the records preview
    const safeTable = selected.replace(/"/g, '""');
    setRecords(runQuery(databaseLike, `SELECT * FROM "${safeTable}" LIMIT 50`));
  }, [db, selected, recordsRefresh]);

  //runs when the database or table list changes, loads all foreign key relationships
  useEffect(() => {
    //if the database hasn't loaded yet, try again later
    if (!db) return;

    const databaseLike = db as DatabaseLike;

    //array that will store all the relationships we find
    const relationshipRows: any[][] = [];

    //go through every table in the database
    for (const t of tables) {
      const safeTable = t.replace(/"/g, '""');

      //PRAGMA foreign_key_list gets all the foreign keys belonging to this table
      const foreignKeys = runQuery(
        databaseLike,
        `PRAGMA foreign_key_list("${safeTable}")`
      );

      //find the positions of the information we need in the query result
      const tableIndex = foreignKeys.columns.indexOf("table");
      const fromIndex = foreignKeys.columns.indexOf("from");
      const toIndex = foreignKeys.columns.indexOf("to");
      const updateIndex = foreignKeys.columns.indexOf("on_update");
      const deleteIndex = foreignKeys.columns.indexOf("on_delete");

      //go through each foreign key found in this table
      for (const fk of foreignKeys.values) {
        relationshipRows.push([
          t,
          fk[fromIndex],
          fk[tableIndex],
          fk[toIndex],
          fk[updateIndex],
          fk[deleteIndex],
        ]);
      }
    }

    //update relationships with all the relationships we found
    setRelationships(relationshipRows);
  }, [db, tables]);

  //show this while the database is still loading
  if (!db) {
    return <p>Loading</p>;
  }

  //const databaseLike = db as Parameters<typeof getSchema>[0];

  //turn the schema into rows for the table - [name, type, constraints]
  const schemaRows = [];
  for (const c of schema) {
    schemaRows.push([c.name, c.type, constraintsOf(c)]);
  }

  //const NewTable = 'Table';

  //build the clickable list of tables on the left
  
// Make clickable list of tables on the left
const tableList = [];

for (const t of tables) {

  let background = "transparent";

  if (t === selected) {
    background = "#e6efff";
  }

  tableList.push(
    <div
      key={t}
      onClick={() => setSelected(t)}
      style={{
        padding: "8px",
        cursor: "pointer",
        fontSize: 12,
        background: background,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}
    >

      {/* Table name */}
      <span>{t}</span>

      {/* Delete table button */}
      <button
        onClick={(e) => {
          // Prevent clicking the table itself
          e.stopPropagation();

          // Need user to confirm
          const confirmed = window.confirm(
            `Are you sure you want to delete the table "${t}"? This will permanently delete all its data.`
          );

          if (!confirmed) return;

          try {

            // Enclose “” marks, so they are read
            const safeTable = t.replace(/"/g, '""');

            // Delete table from database
            db!.exec(`DROP TABLE "${safeTable}"`);

            // Refresh  entire table list
            const updatedTables = getTables(
              db as DatabaseLike
            );

            setTables(updatedTables);

            // If a deleted table was selected, select another one
            if (selected === t) {
              setSelected(updatedTables[0] ?? null);
            }

          } catch (error) {
            alert(
              "Unable to delete table. It may be referenced by another table."
            );
            console.error(error);
          }
        }}
        style={{
          border: "none",
          background: "transparent",
          color: "#999",
          cursor: "pointer",
          fontSize: 16,
          padding: "2px 6px"
        }}
        title="Delete table"
      >
        ×
      </button>

    </div>
  );


    tableList.push(
      <div
        key={t} //react needs a unique key for each item in a list
        onClick={() => setSelected(t)} //click = select this table
        style={{ padding: "4px 8px",
          cursor: "pointer",
          fontSize: 12,
          background: background,
          position: "relative",
        }}
      >
        {t}
      </div>
    );
  }

  //give the active tab bold text and a blue underline
  function tabStyle(name: string) {
    if (name === tab) {
      return { cursor: "pointer",
        fontSize: 12,
        fontWeight: "bold",
        borderBottom:
        "2px solid #4a90e2" };
    }
    return { cursor: "pointer",
      fontSize: 12 };
  }

  return (
    //whole drawer, flex row so the table list and main area sit side by side
    <div style={{ display: "flex",
                  height: "100%" }}>

      {/* left side, the list of tables */}
      <div style={{
          width: 250,
          borderRight: "1px solid #ddd",
          display: "flex",
          flexDirection: "column",
          fontSize: 16,
        }}>

          <div
            className="create-new-table"
            onClick={() => setShowCreateTable(true)}
          >
            Create new table
          </div>

          {/* Display all existing tables */}
          {tableList}

        </div>
      

      {/*right side with tab headings on top and content underneath */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        <div style={{ display: "flex", gap: 16, padding: "6px 12px", borderBottom: "1px solid #ddd" }}>
          <span onClick={() => setTab("Tables")} style={tabStyle("Tables")}>Tables</span>

          {/*new data tab for editing records*/}
          <span onClick={() => setTab("Data")} style={tabStyle("Data")}>Data</span>

          <span onClick={() => setTab("Query")} style={tabStyle("Query")}>Query</span>

          {/*new relationships tab*/}
          <span onClick={() => setTab("Relationships")} style={tabStyle("Relationships")}>Relationships</span>

          <span onClick={() => setTab("Q")} style={tabStyle("Q")}></span>
        </div>

        {/* content area and can scrolls if there's too much */}
        <div style={{ flex: 1,
          overflow: "auto",
          padding: 12 }}>

          {/* Tables tab - only shows if a table is selected and that this tab is active */}
          {selected && tab === "Tables" && (
            <div style={{ display: "flex",
            gap: 16
            }}>
              <div style={{
                flex: 1
                }}>
                <h4 style={{
                  margin: "0 0 6px"
                  }}>
                  Schema {selected} Overview</h4>
                {/* building a {columns, values} object for the schema */}
                <ResultTable
                  result={{
                    columns: ["Column Name", "Type", "Constraints"],
                    values: schemaRows,
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{
                  margin: "0 0 6px"
                  }}>
                    Records
                  </h4>
                <ResultTable result={records} />
              </div>
            </div>
          )}

          {/* Data tab - displays editable records from the selected table */}
          {selected && tab === "Data" && (
            <div>
              <h4 style={{
                margin: "0 0 6px"
              }}>
                Data: {selected}
              </h4>

              {/*editabletable displays the records and lets users add, edit and delete them*/}
              <EditableTable
                db={db as DatabaseLike}
                table={selected}
                columns={schema}
                records={records}
                onRefresh={() => setRecordsRefresh((previous) => previous + 1)}
              />
            </div>
          )}

          {/* Query tab only shows when this tab is active */}
          {selected && tab === "Query" && (
            <QueryBuilder
              // new key = fresh component, so the checkbox will reset when you switch tables
              key={selected}
              // another type cast, ignore it, it's just for TypeScript
              db={db as Parameters<typeof QueryBuilder>[0]["db"]}
              table={selected} //which table to query
              columns={schema} //fills in the checkboxes and dropdowns
            />
          )}

          {/* Relationships tab, displays foreign key relationships */}
          {tab === "Relationships" && (
            <div>
              <h4 style={{ margin: "0 0 6px" }}>
                Database Relationships
              </h4>

              {relationships.length > 0 ? (
                <ResultTable
                  result={{
                    columns: [
                      "Table",
                      "Column",
                      "References Table",
                      "References Column",
                      "On Update",
                      "On Delete",
                    ],
                    values: relationships,
                  }}
                />
              ) : (
                <p style={{ fontSize: 12, color: "#777" }}>
                  None
                </p>
              )}
            </div>
          )}
          
          {selected && tab === "Q" && (

            <div style={{ display: "flex",
            gap: 16
            }}>

            <div style={{
                flex: 1
                }}>
                <h4 style={{
                  margin: "0 0 6px"
                  }}></h4>
            <ResultTable
                  result={{
                    columns: ["Column Name", "Type", "Constraints"],
                    values: [],
                  }}
                /></div>
                </div>
          )}
        </div>
      </div>
     {/* Create new table pop-up */}
      {showCreateTable && (
        <CreateTable
          db={db as DatabaseLike}
          onCancel={() => setShowCreateTable(false)}
          onTableCreated={(tableName) => {

            // Refresh the table list
            const updatedTables = getTables(db as DatabaseLike);
            setTables(updatedTables);

            // Select the newly created table
            setSelected(tableName);

            // Show the Tables tab
            setTab("Tables");

            // Close the popup
            setShowCreateTable(false);

          }}
        />
      )}

    </div>
  );
}