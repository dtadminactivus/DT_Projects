"use client"
import { AppLoaderContext } from "@app/contexts/LoaderContext";
import CommonContainer from "@app/shared/components/CommonContainer";
import dynamic from "next/dynamic";
import { useContext, useEffect, useState } from "react";
import { onaddUserApi, onGetCountryCodesApi } from "@app/core/services/user";
import { onGetUserRolesApi } from "@app/core/services/auth";
import { GroupBase } from "react-select";
import { NotificationContext } from "@app/contexts/NotificationContext";
import { DEFAULT_API_ERROR } from "@app/core/constants/Defaults";

const AddUserForm = dynamic(() => import('../components/AddUserForm'), { ssr: false })

export default function AddUser() {
  const [countryCodes, setCountryCodes] = useState<readonly (string | GroupBase<string>)[]>([])
  const [roles, setRoles] = useState<readonly (string | GroupBase<string>)[]>([])
  const { showLoader } = useContext(AppLoaderContext)
  const { showNotification } = useContext(NotificationContext)

  useEffect(() => {
    handleGetCountryCodes()
    handleGetUserRoles()
  }, [])

  async function handleOnAddUser(values: any) {
    const data: any = {
      ...values,
      role: values.role.value || "",
    }

    const response = await onaddUserApi(data)
    showLoader(true)
    if (response.data && response.status) {
      showNotification({ msg: "User added successfully", color: "success", title: "Success" })
    } else {
      showNotification({ msg: response.message || DEFAULT_API_ERROR, color: "error", title: "Failure" })
    }
    showLoader(false)
  }

  async function handleGetUserRoles() {
    showLoader(true)
    const response = await onGetUserRolesApi()
    if (response.data && response.status) {
      setRoles(response.data.roles)
    }
    showLoader(false)
  }


  async function handleGetCountryCodes() {
    showLoader(true)
    const response = await onGetCountryCodesApi()
    if (response.data && response.status) {
      setCountryCodes(response.data.countryCodes)
    }
    showLoader(false)
  }

  return (
    <CommonContainer>
      <AddUserForm
        onAddUser={handleOnAddUser}
        roles={roles}
        countryCodes={countryCodes} />
    </CommonContainer>)
}