import Image from 'next/image'
import LoaderIcon from "../../public/loading.png"

export default function Loader() {
  return (
    <div className='h-screen w-full fixed bg-black bg-opacity-75 top-0 left-0 z-50'>
      <div className='flex items-center justify-center h-full '>
        <Image
          className='w-[100px] h-[100px] animate-spin'
          src={LoaderIcon}
          alt="Activius Loader"
          priority
        />
      </div>
    </div>
  )
}