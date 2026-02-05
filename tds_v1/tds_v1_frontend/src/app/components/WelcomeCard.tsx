import CommonCard from "@app/shared/components/CommonCard";
import Image from "next/image";
import WelcomeLogo from "../../../public/process.png";
import Link from "next/link";
import AddCircularOutlined from "@app/shared/icons/Add";
import { ROLES } from "@app/core/constants/users";

interface WelcomeCardProps {
  className?: string
  name: string,
  role: string
}

export default function WelcomeCard({ className, name, role }: WelcomeCardProps) {

  function handleButtonRender() {
    switch (role) {
      case ROLES.consultant:
        return (
          <div className="flex gap-2">
            <Link href="/create-project">
              <button className="text-white bg-primary-color p-2 rounded-md mt-20 flex gap-2">
                Create Project
                <AddCircularOutlined fontSize="1.6rem" color="#ffffff" />
              </button>
            </Link>
            <Link href="/add-user">
              <button className="text-white bg-primary-color p-2 rounded-md mt-20 flex gap-2">
                Add User
                <AddCircularOutlined fontSize="1.6rem" color="#ffffff" />
              </button>
            </Link>
          </div>
        )
      default:
        return null;
    }
  }

  return (
    <CommonCard className={`flex justify-between ${className}`} >
      <div>
        <h1 className="text-xl">Welcome,<span className={`font-bold ${className}`}>{name}</span></h1>
        {handleButtonRender()}
      </div>
      <Image src={WelcomeLogo} alt="" className="w-[10rem] h-[10rem]" />
    </CommonCard>
  )
}