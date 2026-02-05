"use client"
import ClientListTable from "@app/components/ClientListTable";
import ProfileCard from "@app/components/ProfileCard";
import WelcomeCard from "@app/components/WelcomeCard";
import { getName, getRole } from "@app/core/helpers/storage";
import { Client } from "@app/core/models/client";
import onGetClientsApi from "@app/core/services/clients";
import CommonContainer from "@app/shared/components/CommonContainer";
import { useEffect, useState } from "react";

export default function Clients() {
  const [name, setName] = useState("")
  const [role, setRole] = useState("")
  const [clients, setClients] = useState<Client[]>([])

  useEffect(() => {
    const name = getName()
    setName(name)
    const role = getRole()
    setRole(role)
    handleOnGetClients()
  }, [])

  async function handleOnGetClients() {
    const response = await onGetClientsApi()
    if (response.data && response.status) {
      setClients(response.data.clients)
    }
  }
  return (
    <CommonContainer>
      <div className="flex gap-2">
        <WelcomeCard name={name} className="w-3/4" role={role} />
        <ProfileCard role={role} name={name} className="!w-1/4" />
      </div>
      <h1 className="mt-4 font-bold text-xl">Clients</h1>
      <ClientListTable clients={clients} />

    </CommonContainer>)
}