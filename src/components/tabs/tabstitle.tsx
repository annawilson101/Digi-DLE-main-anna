
import React from "react"
/* Displays the clickable tab heading and allows a user to click on it */
type Props = {
  title: string
  index: number
  isActive: boolean 
  /* Typescript function -> setSelectedTab takes a number and does not return anything (void) */
  setSelectedTab: (index: number) => void
}

/* React.FC<Props> tells typescript that this is a react functional component that recieves properties matching the props type*/ 
/* we could have simply got React.FC<Props> = ({props}), but then we would have to write props.title to refer to the props title*/
/* instead we can deconstruct props to extract the individual properties */
const TabTitle: React.FC<Props> = ({ title, setSelectedTab, index, isActive }) => {

  return (
    <li
    /* a built in React event handler. It detects when a user clicks on the element and will execute the function below */
    /* on click the setSelectedTab function is executed and the index of the tab clicked on is passed */
    /* this function doesn't decide what tab is active, but receives isActive from its parent (tabs) and changes it's apperance */
      onClick={() => setSelectedTab(index)
      }
      style={{
        cursor: "pointer",
        fontSize: "12px",
        paddingBottom: "4px",
        fontWeight: isActive ? "bold" : "normal",
        borderBottom: isActive ? "2px solid #4a90e2" : "2px solid transparent",
      }}
    >
      {title}
    </li>
  )
}


export default TabTitle