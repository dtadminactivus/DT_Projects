import { ReactNode } from "react"

interface CommonCardCompProps {
  className?: string
  children: ReactNode
}

const CommonCard = ({ className="", children }: CommonCardCompProps) => {
  return (
    <div className={`w-full p-4 shadow-card-shadow rounded-md ${className}`}>
      {children}
    </div>)

}

export default CommonCard
