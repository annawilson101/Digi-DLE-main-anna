import type { ItemType } from "../searchbar/searchbar";

export interface SearchItemDefinition{
  type: ItemType;
  name: string; 
}

export const searchRegistry: SearchItemDefinition[] = [
{ type: "Heading", name: "Heading" },
  { type: "Paragraph", name: "Paragraph" },
  { type: "Button", name: "Button" },
  { type: "Input", name: "Input" },
  { type: "Textarea", name: "Text Area" },
  { type: "Image", name: "Image" },
  { type: "Card", name: "Card" },
];