import { CSSProperties, forwardRef, MouseEvent, ReactNode } from 'react'

interface IconButtonProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  // eslint-disable-next-line no-unused-vars
  onClick?(eve: MouseEvent<HTMLButtonElement>): void;
  disabled?: boolean;
  id?: string;
}

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(({ children, className, onClick, style = {}, disabled = false, id }, ref) => (
  <button className={className} ref={ref} id={id} onClick={onClick} style={style} disabled={disabled}>
    {children}
  </button>
))

IconButton.displayName = 'IconButton'

export default IconButton