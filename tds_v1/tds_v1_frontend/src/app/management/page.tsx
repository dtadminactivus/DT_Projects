"use client"
import { useState } from "react";
import CommonContainer from "../shared/components/CommonContainer";
import imageOne from "../../../public/create.png"
import Image from "next/image";
import CreateProjectForm, { CreateProjectFormProps } from "../components/CreateProjectForm/page";
import Modal from 'react-modal';
import { IoIosArrowBack } from "react-icons/io";
import ProjectListTable from "../components/ProjectListTable";

type Level = "client-approval" | "L1" | "L2" | "L3"

export default function Management() {
  const [projectDetails, setProjectDetails] = useState<CreateProjectFormProps | null>({
    name: "jsajksa",
    companyName: "jskjak",
    email: "hv@gmail,com",
    contactNumber: "8073508926",
    assignedEmployes: [{ label: "1", value: "e1" }, { label: "1", value: "e1" }, { label: "1", value: "e1" }]
  })
  const [openModal, setOpenModal] = useState(false)
  const [level, setLevel] = useState<Level>("L1")

  function handleCloseModal() {
    setOpenModal(false)
    setProjectDetails(null)
  }

  function handleFormSubmit(data: CreateProjectFormProps) {
    setProjectDetails(data)
    setOpenModal(false)
    setLevel("L1")
  }

  return (
    <>
      <Modal
        ariaHideApp={false}
        isOpen={openModal}
        onRequestClose={handleCloseModal}
        contentLabel="Example Modal"
        shouldCloseOnOverlayClick={false}
      >
        <CreateProjectForm onSubmitForm={handleFormSubmit} />
      </Modal>

      <CommonContainer>
        {!projectDetails &&
          <div className="px-10 py-2 shadow-card-shadow w-fit mt-2">
            <Image src={imageOne} alt="" className="w-[10rem] h-[10rem]" />
            <button onClick={() => { setOpenModal(true) }} className="p-2 bg-primary-color text-white mt-4 rounded-md">Create Project(TDS)</button>
          </div>
        }
        {projectDetails &&
          <>
              <ProjectListTable data={[projectDetails]}/>
          </>
        }
      </CommonContainer>
    </>
  )
}