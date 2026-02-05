import Cross from "../icons/cross";
import IconButton from "./IconButton";

interface NotificationCloseProps {
  closeToast: any;
}

export default function NotificationClose({ closeToast }: NotificationCloseProps) {
  return (
    <IconButton className="hidden" onClick={closeToast}>
      <Cross fontSize={16} color="#ffffff"/>
    </IconButton>
  )
}