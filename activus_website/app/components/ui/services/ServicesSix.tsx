import React from "react"
import Container from "../Container"
import Image from "next/image"
import services_five_img from "../../../../public/images/design-build-img.png"

const ServicesSix = () => {
    return (
        <div className="my-16 px-6 max-sm:my-6 max-sm:px-2">
            <Container>
                <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-x-6 max-sm:gap-y-6 items-center mb-4">
                    <div>
                        <div className="relative overflow-hidden cursor-pointer flex justify-start group w-full h-full">
                            <Image src={services_five_img} className="w-11/12 max-sm:w-full transition-all ease-in-out duration-700 group-hover:scale-105" alt="design-build-img"></Image>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-3xl font-semibold text-[#127285] leading-[3rem] mb-4">Design & Build Solutions</h3>
                        <p className="text-base font-medium text-black leading-7">Your vision, brought to life. Our Design & Build services are tailored to meet your industry’s needs, combining creativity with precision.</p>
                        <ul className="list-disc pl-4">
                            <li className="text-base font-medium text-black leading-7"><b>Architectural & Engineering Design:</b> We design spaces that are not only functional but also beautiful.</li>
                            <li className="text-base font-medium text-black leading-7"><b>Construction & Validation:</b> We manage your project from concept to completion, ensuring everything is built to the highest standards.</li>
                        </ul>
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default ServicesSix