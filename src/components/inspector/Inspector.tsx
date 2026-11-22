import { useEditorStore } from "../../state/editorStore";
import Tabs from "../tabs/Tabs";
//import TabTitle from "../tabs/tabstitle";
import Tab from "../../components/tabs/Tab"

export function Inspector() {
  const selectedComponentId =
    useEditorStore((state) => state.selectedComponentId);

  const selectComponent =
    useEditorStore((state) => state.selectComponent);

 return (
  <div>
    <h2>Inspector</h2>
    
    <p>
      Selected: {selectedComponentId ?? "None"}
    </p>

    <button
      onClick={() => selectComponent("Hedgehog")}
    >
      Test Zustand
    </button>
    <div
    style={{
      
    }}>
    <Tabs>
      <Tab title="Properties"></Tab>
      <Tab title="Style"></Tab>
      <Tab title="Style"></Tab>
    </Tabs>
    </div>
  </div>
);
}