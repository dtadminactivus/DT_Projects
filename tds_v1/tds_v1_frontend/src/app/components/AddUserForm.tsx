"use client"
import { ROLES } from "@app/core/constants/users"
import { EMAIL_REGEX, ISNUMBER_REGEX } from "@app/core/constants/validators"
import CommonCard from "@app/shared/components/CommonCard"
import AddCircularOutlined from "@app/shared/icons/Add"
import { Controller, useForm } from "react-hook-form"
import Select, { GroupBase } from 'react-select'

export interface AddUserFormProps {
  email: string
  name: string
  contactNumber: string
  role: string
  desigantion?: string
  association?: string
}

interface AddUserFormCompProps {
  className?: string
  countryCodes: readonly (string | GroupBase<string>)[]
  roles: readonly (string | GroupBase<string>)[]
  // eslint-disable-next-line no-unused-vars
  onAddUser(data: AddUserFormProps): void
}

const roleCustomeStyles = {
  control: (provided: any, state: any) => ({
    ...provided,
    height: "42px",
    color: "red",
    borderColor: "#D1D5DB",
    border: state.isFocused && "2px solid #127285",
    backgroundColor: state.isDisabled ? "#E5E7EB" : provided.backgroundColor,
    boxShadow: "none",
    "&:hover": {
      borderColor: "none",
    },
    marginTop: "8px"
  }),

  placeholder: (provided: any) => ({
    ...provided,
    color: "#9CA3AF",
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis"
  }),
}


function AddUserForm({ className, roles, onAddUser }: AddUserFormCompProps) {
  
  const { register, handleSubmit, formState: { errors }, control,
  } = useForm<AddUserFormProps>({
    defaultValues: {
      name: "",
      email: "",
      contactNumber: "",
      association: "",
      role: ""
    },
    mode: "onChange"
  })

  function handleOnAddUser(data: AddUserFormProps) {
    onAddUser(data)
  }

  return (<>
    <CommonCard className={`p-2 overflow-scroll h-screen ${className}`}>
      <h1 className="text-2xl font-bold mt-2">Add User</h1>
      <form onSubmit={handleSubmit(handleOnAddUser)} className="mt-2 ">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <div>
              <label className="block">Name</label>
              <input {...register("name", {
                required: true, min: {
                  value: 250,
                  message: "Name must not excedd 250 characters"
                }
              })}
                className="border border-gray-300  rounded-md p-2 mt-2 w-full focus:border-primary-color focus:outline-none focus:border-2"
                placeholder="Enter user name"
              />
            </div>
            {errors.name && <p className="text-red-500 mt-2"> Name is required<sup>*</sup></p>}
          </div>
          <div>
            <label className="block">Email</label>
            <input {...register("email", { required: { value: true, message: "Email is required" }, pattern: { value: EMAIL_REGEX, message: "Invalid Email ID" } })}
              placeholder="Enter user email"
              className="border border-gray-300 rounded-md p-2 mt-2 w-full focus:border-primary-color focus:outline-none focus:border-2 "
            />
            {errors.email && <p className="text-red-500 mt-2">{errors.email.message}<sup>*</sup></p>}
          </div>
          <div>
            <label className="block">Contact Number</label>
            <div className="flex mt-2">
              <input {...register("contactNumber", {
                required: { value: true, message: "Contact number is required" },
                pattern: { value: ISNUMBER_REGEX, message: "Invalid contact number", },
                minLength: { value: 10, message: "Invalid contact number" },
                maxLength: { value: 14, message: "Invalid contact number" }
              })}
                placeholder="Enter user contact number"
                className="border border-gray-300  rounded-md p-2 w-full focus:border-primary-color focus:outline-none focus:border-2"
              />
            </div>
            {errors.contactNumber && <p className="text-red-500 mt-2">{errors.contactNumber.message}<sup>*</sup></p>}
          </div>
          <div>
            <label className="block">User Role</label>
            <Controller
              name="role"
              control={control}
              rules={{ required: { value: true, message: "Role is required" } }}
              render={({ field }) => (
                <Select
                  styles={roleCustomeStyles}
                  {...field}
                  placeholder="Select user role"
                  options={roles.filter((obj: any) => obj.value !== ROLES.contractor)}
                />
              )}
            />
            {errors.role && <p className="text-red-500 mt-2">{errors.role.message}<sup>*</sup></p>}
          </div>
        </div>
        <div className="flex justify-end mt-2">
          <button type="submit"
            className={`p-2 mt-2 text-white rounded-md flex gap-2 items-center bg-primary-color `}>
            Add User
            <AddCircularOutlined color="#ffffff" />
          </button>
        </div>
      </form>
    </CommonCard></>)
}

export default AddUserForm
