import React, { type ReactElement, useState } from "react"
import TabTitle from "./tabstitle"
/* Manages which tab is selected and what it displats */

type TabItemProps = {
  title: string
}

/* contains children that are a ReactElement and contain the variables of TabItemProps
e.g., in componentDock <Tab title="Basic">, "Basic" is the string
*/

type Props = {
  children: ReactElement<TabItemProps>[]
}

/* receives tab component as its children */
const Tabs: React.FC<Props> = ({ children }) => {
  /* Update selectedTab using function setSelectedTab, initial value is 0 ("Base") */
  /* selectedTab is the current stores value. setSelectedTab is the function used to update that value, creates the state wuth an initial value of 0 */
  /* setSelectedTab is the function that changes the information, whereas selectedTab is the information */
const [selectedTab, setSelectedTab] = useState(0)

  return (
    <div>
      <ul
      style={{
        display: "flex",
        flexDirection: "row",
        gap: "35px",
        listStyle: "none",
        padding: "8px",
        margin: 0,
      }}>

        {children.map((item, index) => (
          /* Map is an array method in which we loop through each child in the given array and creates a new array based on 
        what we return ({children[selectedTab]})*/
        /* item refers to the react element being processed <Tab title = "Basic"></Tab>
        /* In this case we take the item and index of each child and set its key as the index number, title as its string variable,
        index as its index number in the array*/
          <TabTitle
            key={index}
            title={item.props.title}
            index={index}
            /* checking current selectedTab against the index of the data being processed */
            isActive={selectedTab===index}
            /* this gives the tab title access to setSelectedTab */
            setSelectedTab={setSelectedTab}
          />
        ))}
      </ul>
      
      {children[selectedTab]}
      
    </div>
  )
}
      /* {children[selectedTab]} displays the content of the selected tab */
export default Tabs