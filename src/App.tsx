import { ComponentDock } from "./components/dock/ComponentDock"; //draggable blocks
import { Inspector } from "./components/inspector/Inspector";   //properties of selected item NOT DONE
import { Canvas } from "./components/canvas/Canvas";            //components get dropped onto canvas
//import { searchbardock } from "./components/searchbar/searchbardock"

import { useState } from "react"; //React hook that remembers values between renders so they don't get lost
import { DatabaseDrawer } from "./components/sql/databasedrawer"; //sql tables and query

// returns what should appear on screen.
function App() {
  // State: remembers whether the database drawer is open.
  // drawerOpen = the current value (true/false)
  // setDrawerOpen = the function you call to change it
  // useState(true) = the drawer starts open
  // When you call setDrawerOpen, React re-runs this function and updates the screen.
  const [drawerOpen, setDrawerOpen] = useState(true);

  return (
    // OUTER WRAPPER
    // Holds the whole page. It's a flex container with direction "column",
    // so its three children (header, main, footer) stack top to bottom.
    <div
      style={{
        height: "100vh",          //vh = viewport height
        display: "flex",          //turn on flex layout for canvas, component, inspector
        flexDirection: "column",  //stacks them all vertically
        background: "#F0F8FF",   
      }}
    >
      {/* Fixed height for DIgi-DLE */}
      <header
        style={{
          padding: "16px",                 
          borderBottom: "1px solid #ccc", 
          fontWeight: "bold",
        }}
      >
        Digi-DLE
      </header>

     
      {/* default direction row for all children */}
      <main
        style={{
          display: "flex",   //row
          flex: 1,           //take all remaining space up
          minHeight: 0,  
        }}
      >
    
        <aside
          style={{
            width: "250px",                 
            borderRight: "1px solid #ccc",  
            padding: "16px",
            overflow: "auto", //this is to show a scrollbar if the content is bigger than the panel
          }}
        >
          <ComponentDock />
        </aside>

        <section style={{ flex: 1, padding: "16px", overflow: "auto" }}>
          <Canvas />
        </section>

        {/* RIGHT PANEL: inspector */}
        <aside
          style={{
            width: "250px",              
            borderLeft: "1px solid #ccc",  
            padding: "16px",
            overflow: "auto",
          }}
        >
          <Inspector />
        </aside>
      </main>

      <footer
        style={{
          borderTop: "1px solid #ccc",
          
          height: drawerOpen ? "300px" : "32px", //if drawerOpen is true, height=300px
          display: "flex",
          flexDirection: "column", //stacks the toggle bar above the drawer content
        }}
      >
        <div
          //(o) => !o which flips the value, from true to false and false to true
          //
          onClick={() => setDrawerOpen((o) => !o)}
          style={{
            height: "32px",
            padding: "0 12px", 
            display: "flex",
            alignItems: "center", 
            cursor: "pointer",    //hand cursor
            fontSize: "12px",
            flexShrink: 0,  //doesn't allow bar to dissapear
          }}
        >
          {/* Displays a down arrow when open and a right arrow when shut */}
          {drawerOpen ? "▾" : "▸"} DATABASE
        </div>

        {/* If drawer is open show databasedrawer */}
        {drawerOpen && <DatabaseDrawer />}
        

      </footer>
    </div>
  );
}

// Makes App available to other files (main.tsx imports it and renders it into the page).
export default App;