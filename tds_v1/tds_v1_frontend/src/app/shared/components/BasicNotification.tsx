import Image from 'next/image'
import { NotificationType } from '@app/core/models/notfication'
import Success from '../icons/success'
import Error from '../icons/Error'
import Warning from '../icons/Warning'
import Info from '../icons/Info'

export default function BasicNotification({ msg, color, image, title }: NotificationType) {

  function getIcon() {
    if (image) {
      return <Image src={image} width={40} height={40} alt="Icon" />
    }
    switch (color) {
      case 'success': return <Success fontSize={20} />
      case 'error': return <Error fontSize={20} />
      case 'warning': return <Warning fontSize={20} />
      case 'info': return <Info />
      default: return <Info />
    }
  }

  return (
    <div className="flex gap-3 items-start">
      <div>
        {getIcon()}
      </div>
      <p>
        <span className="block">{title}</span>
        {msg}
      </p>
    </div>
  )
}