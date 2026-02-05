import { ReactNode } from "react"

interface ContainerProps {
  children: ReactNode
}

export default function CommonContainer({ children }: ContainerProps) {
  return (
    <div className="pl-64 pr-4 pt-14 pb-3 overflow-scroll w-full w-screen">
      <div className="p-2">
      {children}
      </div>
    </div>
  )
}