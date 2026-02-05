import { ReactNode } from "react"

interface CommonModalProps {
  children: ReactNode
}

export default function CommonModal({ children }: CommonModalProps) {
  return (
    <div className="">
      {children}
    </div>)
}