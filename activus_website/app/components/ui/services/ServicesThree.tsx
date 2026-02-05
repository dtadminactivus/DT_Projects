import React from "react"
import Container from "../Container"
import Image from "next/image"
import services_caard_icon from "../../../../public/images/services-card-icon.svg"
import services_icon_one from "../../../../public/images/services-icon1.svg"
import services_icon_two from "../../../../public/images/services-icon2.svg"
import services_icon_three from "../../../../public/images/services-icon3.svg"

const ServicesThree = () => {
    return (
        <>
            <div className="my-6 max-sm:bg-[#127285] max-sm:py-6">
                <div className="py-24 bg-[#127285] max-sm:hidden">

                </div>
                <Container className="relative bottom-28 max-sm:bottom-0">
                    <div className="grid grid-cols-3 max-sm:grid-cols-1 place-items-center gap-x-6 max-sm:gap-y-6 px-20">
                        <div className="bg-[#F1F1F1] p-4 rounded-[20px] w-80 h-64 shadow-[rgba(0,0,0,0.24)_0px_3px_8px] flex flex-col items-center justify-center gap-y-6">
                            <div className="flex justify-center">
                                <Image src={services_icon_one} className="w-20" alt="services_icon_one"></Image>
                            </div>
                            <span className="text-[#127285] text-xl font-semibold block text-center leading-9">Liase & <br /> Consulting</span>
                        </div>
                        <div className="bg-[#F1F1F1] p-4 rounded-[20px] w-80 h-64 shadow-[rgba(0,0,0,0.24)_0px_3px_8px] flex flex-col items-center justify-center gap-y-6">
                            <div className="flex justify-center">
                                <Image src={services_icon_two} className="w-20" alt="services_icon_two"></Image>
                            </div>
                            <span className="text-[#127285] text-xl font-semibold block text-center leading-9">Project Management Office <br /> (PMO) & Turnkey Solutions</span>
                        </div>
                        <div className="bg-[#F1F1F1] p-4 rounded-[20px] w-80 h-64 shadow-[rgba(0,0,0,0.24)_0px_3px_8px] flex flex-col items-center justify-center gap-y-6">
                            <div className="flex justify-center">
                                <Image src={services_icon_three} className="w-20" alt="services_icon_three"></Image>
                            </div>
                            <span className="text-[#127285] text-xl font-semibold block text-center leading-9">Technical Consulting <br /> Services & Design & Build</span>
                        </div>
                    </div>
                </Container>
            </div>
        </>
    )
}

export default ServicesThree