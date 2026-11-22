export type ComponentType =
  | "Heading"
  | "Paragraph"
  | "Button"
  | "Input"
  | "Textarea"
  | "Image"
  | "Card";

export interface CanvasComponent {
  id: string;
  type: ComponentType;
  properties: Record<string, unknown>;
  position: Position;
}

// Added Position interface for mouse locating
export interface Position {
  x: number;
  y: number;
}