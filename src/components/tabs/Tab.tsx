import React from 'react'
/* Content of each tab*/

/* Defining the props type*/
type Props = {
  title: string
  /* The content between the opening and closing <Tab> */ 
  /* ? means children are optional*/
  /* Children may refer to content in <p></p> inside the <Tab title="basic">
  /* React.ReactNode is a React type that allows the children property to contain different types of rederable content, this could */
  /* be HTML elements, text, numbers and so on */
  children?: React.ReactNode
}

/* receiving and displaying the children, essentially extracting the children from the props type*/
/*  */
const Tab: React.FC<Props> = ({ children }) => {
  /* returns each child to be displayed when tab is called */
  return <div>{children}</div>
}

export default Tab