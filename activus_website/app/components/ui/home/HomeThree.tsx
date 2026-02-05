"use client";
import React, { useState } from "react"
import Container from "../Container"
import Image from "next/image"
import home_img_three from "../../../../public/images/home-two-img2.png"
import AccordionBox from "../AccordionBox";

const HomeThree = () => {

    const [open, setOpen] = useState<boolean>(false)

    return (
        <div>
            <Container>
                <div className="py-6">
                    <div className="grid grid-cols-2 max-sm:grid-cols-1 items-center gap-x-4">
                        <div>
                            <div className="p-4 max-sm:p-4">
                                <div className="relative overflow-hidden cursor-pointer block group w-full h-full">
                                    <Image src={home_img_three} className="w-12/12 max-sm:w-full transition-all ease-in-out duration-700 group-hover:scale-105" loading="lazy" alt="home_img_three"></Image>
                                </div>
                            </div>
                        </div>
                        <div className="p-12 max-sm:p-4">
                            <h3 className="text-4xl max-sm:text-2xl font-semibold text-[#127285] leading-[3rem] mb-6 max-sm:mb-4">Pioneering Excellence in Industrial Solutions</h3>
                            <p className="text-base text-[#1F1F1F] font-medium mb-4">At Activus Industrial Design and Build LLP, our story is rooted in a passion for transformation. We embarked on this journey with a clear vision: to reshape the industrial landscape by offering a holistic approach that seamlessly integrates every phase of a project’s life cycle. From the spark of an idea to the final touches of execution, we are pioneers in delivering a complete suite of services, ensuring that every project we touch is a testament to excellence and innovation. We’re not just building structures; we’re building the future, with quality and precision that stand the test of time. Join us in shaping tomorrow, today.</p>

                            <div className="flex flex-col gap-y-6 max-sm:px-0 max-sm:mx-0">
                                <AccordionBox title="Trailblazing Excellence in Industrial Innovation" subtitle="At Activus Industrial Design and Build LLP, we’re not just part of the industry; we lead it. As pioneers in a competitive landscape, we proudly stand among the top 5% of industry experts capable of mastering the manufacturing of specialized products. Our wide-ranging expertise spans multiple sectors, allowing us to deliver innovative solutions that consistently exceed the highest standards. We don’t just meet expectations; we set them. Join us on a journey where excellence isn’t just a goal—it’s our standard." i={1} isOpen={open} setIsOpen={setOpen}></AccordionBox>
                                <AccordionBox title="Crafting Custom Industrial Solutions from Start to Finish" subtitle="At Activus Industrial Design and Build LLP, we know that every project has its own story. That’s why our approach is anything but one-size-fits-all. From land acquisition to factory commissioning, we integrate every aspect of industrial project management, ensuring that your vision is brought to life with precision and care. We listen, we adapt, and we deliver solutions tailored to your unique needs and goals. With Activus, your project isn’t just another job—it’s a partnership, crafted to succeed on your terms." i={2} isOpen={open} setIsOpen={setOpen}></AccordionBox>
                            </div>

                            <div className="max-sm:flex justify-center">
                                <button className="bg-[#127285] text-white font-medium text-sm px-12 py-4 mt-10 rounded-sm border-[1px] border-[#127285] hover:bg-transparent hover:text-[#127285] transition-all ease-in-out duration-300">Learn More</button>
                            </div>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default HomeThree