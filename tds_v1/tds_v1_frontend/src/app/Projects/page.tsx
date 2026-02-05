"use client"
import ProfileCard from "@app/components/ProfileCard";
import WelcomeCard from "@app/components/WelcomeCard";
import { getName, getRole } from "@app/core/helpers/storage";
import CommonContainer from "@app/shared/components/CommonContainer";
import { useEffect, useState } from "react";

export default function Projects() {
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
      <h1 className="mt-4 font-bold text-xl">Projects</h1>
    </CommonContainer>)
}