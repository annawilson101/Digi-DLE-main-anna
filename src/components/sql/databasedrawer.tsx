import { useEffect, useState } from "react";
import { useDatabase } from "./database";
import { constraintsOf, getSchema, getTables, runQuery } from "./databaseutil";
import { ResultTable } from "./tables";
import { QueryBuilder } from "./querybuilder";

export function DatabaseDrawer() {
  //the sqlite database, null until it finishes loading
  // this calls the useDatabase() function in database to set up the database
  const db = useDatabase();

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

  //runs whenever you click a different table, loads its schema and rows
  useEffect(() => {
    // need both a database OR selected table first
    if (!db || !selected) return;

    //same type cast as above, just saved so I don't type it twice
    const databaseLike = db as Parameters<typeof getSchema>[0];

    //column info for the schema grid
    setSchema(getSchema(databaseLike, selected));

    //first 50 rows for the records preview
    setRecords(runQuery(databaseLike, "SELECT * FROM " + selected + " LIMIT 50"));
  }, [db, selected]);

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

  //build the clickable list of tables on the left
  const tableList = [];
  for (const t of tables) {
    let background = "transparent";
    if (t === selected) {
      background = "#e6efff";
    }

    tableList.push(
      <div
        key={t} //react needs a unique key for each item in a list
        onClick={() => setSelected(t)} //click = select this table
        style={{ padding: "4px 8px", 
          cursor: "pointer", 
          fontSize: 12, 
          background: background 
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

      {/* left side - list of tables */}
      <div style={{ width: 160, 
        borderRight: "1px solid #ddd", 
        padding: 8, 
        overflowY: "auto" }}>
        <strong style={{ fontSize: 12 }}>DATABASE</strong>
        {tableList}
      </div>

      {/* right side with tab headings on top and content underneath */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

        <div style={{ display: "flex", gap: 16, padding: "6px 12px", borderBottom: "1px solid #ddd" }}>
          <span onClick={() => setTab("Tables")} style={tabStyle("Tables")}>Tables</span>
          <span onClick={() => setTab("Query")} style={tabStyle("Query")}>Query</span>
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

          {/* Query tab only shows when this tab is active */}
          {selected && tab === "Query" && (
            <QueryBuilder
              // new key = fresh component, so the checkboxes reset when you switch tables
              key={selected}
              // another type cast, ignore it, it's just for TypeScript
              db={db as Parameters<typeof QueryBuilder>[0]["db"]}
              table={selected} //which table to query
              columns={schema} //fills in the checkboxes and dropdowns
            />
          )}
        </div>
      </div>
    </div>
  );
}