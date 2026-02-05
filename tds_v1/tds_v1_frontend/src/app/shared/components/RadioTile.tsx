import { ReactNode } from "react"

interface RadioTileProps {
  className?: string
  value?: string | boolean
  title: string
  message: string
  icon: ReactNode
  // eslint-disable-next-line no-unused-vars
  onChange(value: string | boolean): void
}

export default function RadioTile({ className, value, title, message, icon }: RadioTileProps) {
  function handleOnChange() {
    return value
  }

  return (
    <div
      onChange={handleOnChange}
      className={`flex gap-2 border-gray-500 p-2 rounded-md w-fit ${className}`}>
      <div>
        {icon}
      </div>
      <div>
        <h1>{title}</h1>
        <h1>{message}</h1>
      </div>
    </div>)
}