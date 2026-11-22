import type { ComponentType } from "../types/component";

export interface ComponentDefinition {
  type: ComponentType;
  name: string;
}

export const componentRegistry: ComponentDefinition[] = [
  { type: "Heading", name: "Heading" },
  { type: "Paragraph", name: "Paragraph" },
  { type: "Button", name: "Button" },
  { type: "Input", name: "Input" },
  { type: "Textarea", name: "Text Area" },
  { type: "Image", name: "Image" },
  { type: "Card", name: "Card" },
];