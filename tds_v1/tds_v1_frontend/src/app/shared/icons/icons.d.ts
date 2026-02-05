import { CSSProperties } from 'react'

export interface IconTypes {
  color?: CSSProperties['color'] | ReactNode;
  fontSize?: CSSProperties['fontSize'];
  rotate?: number;
  className?: string;
}