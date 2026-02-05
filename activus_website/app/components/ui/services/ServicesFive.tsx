import React from "react"
import Container from "../Container"
import Image from "next/image"
import services_four_img from "../../../../public/images/services-four-img.png"
import services_four_img2 from "../../../../public/images/turnkey-img.png"

const ServicesFive = () => {
    return (
        <div className="my-28 px-6 max-sm:px-2 max-sm:my-10">
            <Container>
                <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-x-6 max-sm:gap-y-6 items-center mb-4">
                    <div>
                        <h3 className="text-3xl max-sm:text-2xl font-semibold text-[#127285] leading-[3rem] mb-4">Turnkey Project Management</h3>
                        <p className="text-base font-medium text-black leading-7">We make managing your project easy. Our integrated approach ensures everything runs smoothly from start to finish.</p>
                        <ul className="list-disc pl-4">
                            <li className="text-base font-medium text-black leading-7"><b>Greenfield Project Management:</b> From initial studies to the final build, we manage your project with a focus on quality and efficiency.</li>
                            <li className="text-base font-medium text-black leading-7"><b>Engineering, Procurement, and Construction (EPC):</b> We take care of all the technical details, ensuring your project is completed on time and within budget.</li>
                        </ul>
                    </div>
                    <div className="max-sm:order-first">
                        <div className="relative overflow-hidden cursor-pointer flex justify-end group w-full h-full">
                            <Image src={services_four_img2} className="w-10/12 max-sm:w-full transition-all ease-in-out duration-700 group-hover:scale-105" alt="services_four_img"></Image>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default ServicesFive