
//use state stores the database, useeffect runs the setup code
import { useEffect, useState } from "react";
import initSqlJs, { type Database } from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";

export function useDatabase() {
  const [db, setDb] = useState<Database | null>(null);

  useEffect(() => {

    initSqlJs({ locateFile: () => wasmUrl }).then((SQL) => {

        //initializes the new database
      const database = new SQL.Database();
    //create tables and insert values 
      database.run(`
        CREATE TABLE students (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          course TEXT NOT NULL,
          email TEXT UNIQUE,
          status TEXT DEFAULT 'Active'
        );
        INSERT INTO students (id, name, course, email, status) VALUES
          (101, 'Anna Wilson',  'DIGI202',      'anna@example.com', 'Active'),
          (102, 'Ben Smith', 'DATA202', 'ben@example.com',   'Active'),
          (103, 'Allan Sylvestor',   'DIGI202',    'allan@example.com',  'Inactive'),
          (104, 'Cathal Doyla',  'DIGI202',      'cathal@example.com', 'Active');

        CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
        INSERT INTO courses (title) VALUES ('DIGI'), ('DIGI'), ('DIGI');

        CREATE TABLE enrollments(id INTEGER PRIMARY KEY, title TEXT NOT NULL, total_students INTEGER DEFAULT 0);
        INSERT INTO enrollments(title) VALUES ('DIGI'), ('DIGI'), ('DIGI');

        CREATE TABLE attendance(id INTEGER PRIMARY KEY , student_id INTEGER NOT NULL, name TEXT NOT NULL, status TEXT DEFAULT 'Not Present');
        INSERT INTO attendance (id, student_id, name, status) VALUES (101, 111, 'Anna Wilson', ''),
          (102, 112, 'Ben Smith',  'Present'),
          (103, 113, 'Allan Sylvestor',   'Present'),
          (104, 114, 'Cathal Doyla', '');
      `);

      setDb(database);
    });
  }, []);
//if not empty returns db instead of null on re-render
  return db; // connection to the database
}