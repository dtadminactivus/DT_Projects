import React from "react"
import Container from "../Container"
import Image from "next/image"
import services_three_img from "../../../../public/images/services-three-img.png"
import services_three_img2 from "../../../../public/images/services-consult-img.png"

const ServicesFour = () => {
    return (
        <div className="px-6 max-sm:px-2">
            <Container>
                <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-x-6 max-sm:gap-y-6 items-center mb-4">
                    <div>
                        <div className="relative overflow-hidden cursor-pointer flex justify-start group w-full h-full">
                            <Image src={services_three_img2} className="w-10/12 max-sm:w-full transition-all ease-in-out duration-700 group-hover:scale-105" loading="lazy" alt="services_three_img2"></Image>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-3xl max-sm:text-2xl font-semibold text-[#127285] leading-[3rem] mb-4">Strategic Consulting & Project Planning</h3>
                        <p className="text-base font-medium text-black leading-7 mb-2">Every successful project starts with a strong foundation. Our consulting services guide you from the very beginning, helping you navigate complex decisions with confidence.</p>
                        <ul className="list-disc pl-4">
                            <li className="text-base font-medium text-black leading-7"><b>Industrial Land Acquisition:</b> We handle everything—from finding the perfect site to getting all the approvals you need.</li>
                            <li className="text-base font-medium text-black leading-7"><b>Compliance & Risk Management:</b> We keep your project on the right side of regulations, minimizing risks every step of the way.</li>
                        </ul>
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default ServicesFour