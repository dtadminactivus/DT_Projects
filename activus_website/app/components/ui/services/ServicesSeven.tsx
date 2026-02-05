import React from "react"
import Container from "../Container"
import Image from "next/image"
import services_six_img from "../../../../public/images/tech-consult-img.png"

const ServicesSeven = () => {
    return (
        <div className="my-16 px-6 max-sm:my-6 max-sm:px-2">
            <Container>
                <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-x-6 max-sm:gap-y-6 items-center mb-4">
                    <div>
                        <h3 className="text-3xl font-semibold text-[#127285] leading-[3rem] mb-4">Technical Consulting & Specialized Solutions</h3>
                        <p className="text-base font-medium text-black leading-7">We’re here to help you reach your goals, whether it’s ensuring safety, boosting efficiency, or meeting environmental standards.</p>
                        <ul className="list-disc pl-4">
                            <li className="text-base font-medium text-black leading-7"><b>Feasibility Studies:</b> We evaluate your project’s potential, giving you the insights you need to move forward with confidence.</li>
                            <li className="text-base font-medium text-black leading-7"><b>Sustainability & Compliance:</b> We partner with you to create solutions that are good for your business and the environment.</li>
                        </ul>
                    </div>
                    <div className="max-sm:order-first">
                        <div className="relative overflow-hidden cursor-pointer flex justify-end group w-full h-full">
                            <Image src={services_six_img} className="w-10/12 max-sm:w-full transition-all ease-in-out duration-700 group-hover:scale-105" alt="tech-consult-img"></Image>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default ServicesSeven