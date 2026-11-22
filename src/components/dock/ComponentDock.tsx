//import { useRef } from "react";
import { componentRegistry } from "../../data/componentRegistry";
//import { useEditorStore } from "../../state/editorStore";
//import type { ComponentType }
//  from "../../types/component";
import React from "react"
import Tabs from "../../components/tabs/Tabs"
import Tab from "../../components/tabs/Tab"

/*
Event: Type of event that is being handled (drag, drop, etc)
React.Drag event: event that is occuring, tells typescript what specific event it is, e.g., drag
<HTMLDivElement>: tells typescript that this event is from a div element stored below
*/

export function ComponentDock() {
    /*React.DragEvent -> handler function for when users drag and drop elements on page */
    /* dataTranfers -> the data that is being dragged/dropped */
    const handleDragStart = (event: React.DragEvent<HTMLDivElement>) => {
      event.dataTransfer.setData("ComponentType", event.currentTarget.id);
    };

return (
    <div>
      <h2>Components</h2>
      <div
        >
      <Tabs>
            <Tab title="Basic">
              <div
              style={{
                display: "flex",
                flexDirection: "row",
                flexWrap: "wrap", /* wrap onto the next line when out of space */
                gap: "8px",
                
              }}>
               
              {componentRegistry.map((component) => (
                <div
                
                  id={component.type}
                  key={component.type}
                  /*Allow element to be dragged*/
                  draggable={true}
                  onDragStart={handleDragStart}
                  style={{
                    border: "1px solid #ccc",
                    padding: "8px",
                    marginBottom: "8px",
                    cursor: "grab",
                    color: "red",
                    width: "50px",
                    fontSize: "10px",
                  }}>
                  {component.name}
                </div>
              ))}
              </div>
            </Tab>
            <Tab title="Layout">Test</Tab>
            <Tab title="Data">Test</Tab>
            <Tab title="Media">Test</Tab>
          </Tabs>
          </div>

      
    </div>
  );
}