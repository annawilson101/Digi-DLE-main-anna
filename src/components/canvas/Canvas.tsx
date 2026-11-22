import { useRef} from "react";
import { useEditorStore }
  from "../../state/editorStore";
  import type { ComponentType }
  from "../../types/component";

  //Next steps: Position box properly based on where the user drops it
  //Calculate size of box - currently using width: 200px
  //Check if boxes can be placed on top of each other
  //If box placed outside of canvas automatically readjust to the edge of canvas and fit inside box

export function Canvas() {
  /* Enable to locate users mouse movements for drag and drop purposes */
  /* useRef allows for any type, here we define either a Div element or a null element */
  const canvasRef = useRef<HTMLDivElement>(null);
  
  const components =
    useEditorStore(
      (state) => state.components
    );
    const addComponent = 
    useEditorStore(
      (state) => state.addComponent
    );


    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
      /* Overide HTML default settings to allow drag and drop */
      event.preventDefault();
      /* as is used as element returned will be a ComponentType, so we can specify its type */
      const componentType =event.dataTransfer.getData("ComponentType") as ComponentType;
      const canvas = canvasRef.current;
      /* check that canvas is not null */
      if (!canvas){
        return;
      }
      /* Get users mouse location */
      const c = canvas.getBoundingClientRect();
      
      const x = event.clientX - c.left;
      //need to figure out how to position properly
      const y = event.clientY - c.top;
      if (componentType) {
        addComponent(componentType, {x,y});
      }
      console.log("Dropped:", componentType)
    };
    const enableDropping = (event: React.DragEvent<HTMLDivElement>) => {
      /*Override HTML default settings to receive drop*/
      event.preventDefault();
    };
    const handleDragStart = (event: React.DragEvent<HTMLDivElement>) => {
      event.dataTransfer.setData("ComponentType", event.currentTarget.id);
    };

  console.log(
    "Canvas components:",
    components
  );

  return (
    /*Allows the element to be dropped onto the canvas*/
    <div onDrop = {handleDrop} onDragOver={enableDropping} ref={canvasRef}
            style={{
            //padding: "8px",
            //marginBottom: "8px",
            position: "relative",
            minHeight: "600px",
            
          }}
    >
      
      <h2>Canvas</h2>

      {components.map((component) => (
        <div draggable={true}
          onDragStart={handleDragStart}
          key={component.id}
          style={{
            position: "absolute",
            left: component.position.x,
            top: component.position.y,
            border: "1px solid #ccc",
            padding: "8px",
            marginBottom: "8px",
            cursor: "grab",
            width: "50px",
            color: "red",
            fontSize: "10px",
          }}
        >
        
          {component.type}
        </div>
      ))}

    </div>
  );
}