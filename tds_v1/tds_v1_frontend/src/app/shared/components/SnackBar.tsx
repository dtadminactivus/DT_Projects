interface SnackBarProps {
  className?: string
  title: string
  message: string
}

const SnackBar = ({ className = "", title, message }: SnackBarProps) => {
  return (
    <div className={`p-2  bg-red-500 rounded-md ${className}`}>
      <h1 className="text-white">{title}</h1>
      <p>{message}</p>
    </div>)
}

export default SnackBar
