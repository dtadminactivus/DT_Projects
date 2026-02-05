import React from "react"
import Container from "../Container"
import Image from "next/image"
import collab_icon from "../../../../public/images/collab-icon.png"
import trust_icon from "../../../../public/images/trust-icon.png"
import transparency_icon from "../../../../public/images/transparency-icon.png"
import integrity_icon from "../../../../public/images/integrity-icon.png"

const AboutFour = () => {
    return (
        <div className="my-20">
            <Container>
                <div>
                    <h3 className="text-3xl font-semibold text-[#127285] text-center mb-6">Our Core Values</h3>
                    <h6 className="text-base text-black font-medium text-center mb-10">Our values shape the culture of our organization and define the <br /> characas of our company.</h6>
                    <div className="flex justify-between max-sm:flex-col max-sm:gap-y-12 gap-x-32">
                        <div className="bg-[#D9D9D9] rounded-tr-[50px] rounded-bl-[50px] py-4 px-6">
                            <div className="flex justify-center relative bottom-12">
                                <Image src={collab_icon} className="w-16" loading="lazy" alt="collab_icon"></Image>
                            </div>
                            <div className="relative bottom-5">
                                <h5 className="text-lg font-semibold text-[#127285] text-center">Collaboration</h5>
                                <p className="text-sm text-black font-normal text-center">We believe that the best results come from working together. <br className="max-sm:hidden" /> Collaboration is key to our success, both within our team and with <br className="max-sm:hidden" /> our clients, as we work hand in hand to achieve shared goals.</p>
                            </div>
                        </div>
                        <div className="bg-[#D9D9D9] rounded-tr-[50px] rounded-bl-[50px] py-4 px-6">
                            <div className="flex justify-center relative bottom-12">
                                <Image src={transparency_icon} className="w-16" loading="lazy" alt="transparency_icon"></Image>
                            </div>
                            <div className="relative bottom-5">
                                <h5 className="text-lg font-semibold text-[#127285] text-center">Excellence</h5>
                                <p className="text-sm text-black font-normal text-center">Excellence is not just a goal its a standard. We strive for <br className="max-sm:hidden" /> perfection in every project, ensuring that the work we <br className="max-sm:hidden" /> deliver is of the highest quality and meets the needs of our clients <br className="max-sm:hidden" /> with precision and care.</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-between max-sm:flex-col max-sm:gap-y-12 gap-x-32 mt-20 max-sm:mt-14">
                        <div className="bg-[#D9D9D9] rounded-tr-[50px] rounded-bl-[50px] py-4 px-6">
                            <div className="flex justify-center relative bottom-12">
                                <Image src={trust_icon} className="w-16" loading="lazy" alt="trust_icon"></Image>
                            </div>
                            <div className="relative bottom-5">
                                <h5 className="text-lg font-semibold text-[#127285] text-center">Innovation</h5>
                                <p className="text-sm text-black font-normal text-center">We are driven by a passion for innovation. By embracing the latest <br className="max-sm:hidden" /> technologies and exploring new ideas, we continuously push the <br className="max-sm:hidden" /> boundaries of whats possible, delivering solutions that <br className="max-sm:hidden" /> are both creative and practical.</p>
                            </div>
                        </div>
                        <div className="bg-[#D9D9D9] rounded-tr-[50px] rounded-bl-[50px] py-4 px-6">
                            <div className="flex justify-center relative bottom-12">
                                <Image src={integrity_icon} className="w-16" loading="lazy" alt="integrity_icon"></Image>
                            </div>
                            <div className="relative bottom-5">
                                <h5 className="text-lg font-semibold text-[#127285] text-center">Integrity</h5>
                                <p className="text-sm text-black font-normal text-center">We believe in doing whats right, even when no one is watching. <br /> Integrity is at the heart of our operations, ensuring that we remain <br /> honest, transparent, and accountable in all our dealings.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default AboutFour