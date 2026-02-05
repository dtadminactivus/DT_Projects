"use client"
import { NotificationType } from '@app/core/models/notfication';
import BasicNotification from '@app/shared/components/BasicNotification';
import NotificationClose from '@app/shared/components/NotificationClose';
import { createContext, FC, ReactNode, } from 'react'
import { toast } from "react-toastify";

interface Props {
  children: ReactNode;
}

// eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
export const NotificationContext = createContext({ showNotification: ({ msg, color,image }: NotificationType) => { console.log(`Dummy Notification`) } })

export const NotificationProvider: FC<Props> = ({ children }) => {

  const showNotification = ({ msg, image, color ,title}: NotificationType) => {
    toast(
      <BasicNotification msg={msg} image={image} color={color} title={title} />
      , {
        autoClose: 5000,
        position: 'top-right',
        closeOnClick: false,
        pauseOnHover: false,
        hideProgressBar: true,
        icon: false,
        theme:"colored",
        closeButton: ({ closeToast }) => <NotificationClose closeToast={closeToast} />
      })

  }

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
    </NotificationContext.Provider>
  )
}