export type ItemType = | "Heading"
  | "Paragraph"
  | "Button"
  | "Input"
  | "Textarea"
  | "Image"
  | "Card";

export interface SearchItem {
    id: string;
    name: string;
    type: ItemType;
}