"use client"
import { useEffect, useState } from "react"
import CommonContainer from "../shared/components/CommonContainer"
import CommonCard from "@app/shared/components/CommonCard"
import WelcomeCard from "@app/components/WelcomeCard"
import ProfileCard from "@app/components/ProfileCard"
import { numberFormatter } from "@app/core/helpers/NumberHelper"
import { getName, getRole } from "@app/core/helpers/storage"
import Arrow from "@app/shared/icons/Arrow"
import Link from "next/link"

const Dashboard = () => {
  const [name, setName] = useState("")
  const [role, setRole] = useState("")

  useEffect(() => {
    const name = getName()
    setName(name)
    const role = getRole()
    setRole(role)
  }, [])

  return (
    <CommonContainer>
      <div className="flex gap-2">
        <WelcomeCard name={name} className="w-3/4" role={role} />
        <ProfileCard role={role} name={name} className="!w-1/4" />
      </div>
      <div>
        <h1 className="text-2xl font-bold mt-2">Overview</h1>
        <div className="grid grid-cols-3 gap-2 mt-2">
          <CommonCard className="h-[10rem]">
            <h1 className="mt-2 text-base text-primary-color">Projects</h1>
            <h1 className="mt-2 font-bold text-4xl">{numberFormatter(10, 2)}</h1>
            <div className="flex justify-end">
              <button className="mt-4 bg-primary-color p-2 text-white rounded-md flex gap-2 item-center">
                View
                <Arrow rotate={360} color="#ffffff" />
              </button>
            </div>
          </CommonCard>
          <CommonCard className="h-[10rem]">
            <h1 className="mt-2 text-base text-primary-color">Clients</h1>
            <h1 className="mt-2 font-bold text-4xl">{numberFormatter(5, 2)}</h1>
            <div className="flex justify-end">
              <Link href="clients">
              <button className="mt-4 bg-primary-color p-2 text-white rounded-md flex gap-2 item-center">
                View
                <Arrow rotate={360} color="#ffffff" />
              </button>
              </Link>
            </div>
          </CommonCard>
          <CommonCard className="h-[10rem]">
            <h1 className="mt-2 text-base text-primary-color">Contractor</h1>
            <h1 className="mt-2 font-bold text-4xl">{numberFormatter(2, 2)}</h1>
            <div className="flex justify-end">
              <button className="mt-4 bg-primary-color p-2 text-white rounded-md flex gap-2 item-center">
                View
                <Arrow rotate={360} color="#ffffff" />
              </button>
            </div>
          </CommonCard>
        </div>
      </div>
    </CommonContainer>
  )
}

export default Dashboard
