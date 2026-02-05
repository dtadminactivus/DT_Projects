import React from "react"
import Container from "../Container"
import Image from "next/image"
import people_img from "../../../../public/images/people-icons.png"

const ServicesOne = () => {
    return (
        <div className="bg-[url('/images/services-bg.png')] bg-cover bg-center min-h-svh bg-no-repeat grid items-center justify-center px-6 max-sm:px-4 max-sm:pt-16">
            <Container className="flex flex-col items-center gap-y-6 mt-6">
                <h1 className="text-6xl max-sm:text-[3rem] font-bold leading-[3rem] text-white text-center">Our Services</h1>
                <span className="text-2xl font-semibold text-white text-center">One Stop Solution for Industrial Projects</span>
                <span className="text-lg font-medium text-white text-center">At Activus, our services are the cornerstone of our commitment to excellence. We don’t just provide solutions <br className="max-sm:hidden" /> we partner with you to turn challenges into opportunities.</span>
                {/* <div className="bg-[rgba(255,255,255,0.25)] backdrop-blur-[4px] rounded-full border-[1px] border-[rgba(255,255,255,0.18)] px-4 py-4">
                    <div className="flex justify-evenly items-center gap-x-2">
                        <div>
                            <Image src={people_img} className="w-24" loading="lazy" alt="people_img"></Image>
                        </div>
                        <span className="text-sm text-[#127285] font-semibold">+20k Hosting</span>
                        <span className="text-base text-white font-semibold">Users Connected</span>
                    </div>
                </div> */}
            </Container>
        </div>
    )
}

export default ServicesOne