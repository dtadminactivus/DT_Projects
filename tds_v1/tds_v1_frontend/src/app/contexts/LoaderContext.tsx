"use client"
import Loader from '@app/loader';
import { useState, createContext, FC, ReactNode } from 'react'

interface Props {
  children: ReactNode;
}

export const AppLoaderContext = createContext({ showLoader: (show: boolean) => { console.log(`Dummy Loader ${show}`) } })

export const AppLoaderProvider: FC<Props> = ({ children }) => {
  const [show, setShow] = useState(false)

  const showLoader = (loadershow: boolean) => {
    if (loadershow) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    setShow(loadershow)
  }

  return (
    <AppLoaderContext.Provider value={{ showLoader }}>
      {show && <Loader />}
      {children}
    </AppLoaderContext.Provider>
  )
}