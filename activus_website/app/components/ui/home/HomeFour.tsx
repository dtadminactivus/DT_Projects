import React from "react"
import Container from "../Container"
import Image from "next/image"
import rocket_icon from "../../../../public/images/rocket-icon.png"
import bulb_icon from "../../../../public/images/bulb-icon.png"
import round_tick_icon from "../../../../public/images/round-tick-icon.png"
import sec_four_img2 from "../../../../public/images/home-four-img1.png"

const HomeFour = () => {
    return (
        <div className="py-4">
            <Container>
                <div className="grid grid-cols-5 max-sm:grid-cols-1 items-center gap-x-12 max-sm:gap-y-6 px-14 max-sm:px-0">
                    <div className="col-span-3 max-sm:col-span-1">
                        <h4 className="text-4xl font-semibold leading-[3rem] text-[#127285] mb-12 max-sm:mb-6">Why Activus</h4>
                        <div className="flex flex-col items-start space-y-8 gap-y-4 relative">
                            <div className="flex items-start space-x-4 relative">
                                <div className="w-fit h-fit">
                                    <div className="flex items-center justify-center w-12 h-12 bg-[#127285] text-white rounded-full">
                                        <Image src={rocket_icon} className="w-6 h-6" loading="lazy" alt="rocket_icon"></Image>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-y-4">
                                    <h2 className="text-lg font-bold text-[#127285]">Tailored Excellence for Every Client</h2>
                                    <p className="text-sm text-[#1F1F1F] font-medium">At Activus, we believe that every project tells a unique story. That’s why we place customization at the forefront of our services. We understand that your needs are distinct, and we are committed to crafting solutions that are as unique as your vision. By working closely with you, we deliver deep into your challenges and objectives, ensuring that every strategy we develop is not just aligned with your goals but also paves the way for extraordinary outcomes.</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-4 relative">
                                <div className="w-fit h-fit">
                                    <div className="flex items-center justify-center w-12 h-12 bg-[#127285] text-white rounded-full">
                                        <Image src={bulb_icon} className="w-6 h-6" loading="lazy" alt="bulb_icon"></Image>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-y-4">
                                    <h2 className="text-lg font-bold text-[#127285]">Relentless Pursuit of Quality and Innovation</h2>
                                    <p className="text-sm text-[#1F1F1F] font-medium">At the core of our philosophy is a relentless pursuit of excellence. We don’t just build; we innovate. Our commitment to quality is unwavering, and we constantly push the boundaries of what’s possible in industrial design and construction. By embracing cutting-edge technologies and pioneering best practices, we don’t just meet expectations—we surpass them. With Activus, you’re not just getting a service; you’re getting a partner dedicated to redefining the standards of your industry.</p>
                                </div>
                                <div className="absolute -top-[8.3rem] left-[5px] h-24 max-sm:h-60 max-sm:hidden border-l-2 border-[#127285]"></div>
                            </div>
                            <div className="flex items-start space-x-4 relative">
                                <div className="w-fit h-fit">
                                    <div className="flex items-center justify-center w-12 h-12 bg-[#127285] text-white rounded-full">
                                        <Image src={round_tick_icon} className="w-6 h-6" loading="lazy" alt="round_tick_icon"></Image>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-y-4">
                                    <h2 className="text-lg font-bold text-[#127285]">Partnering for a Brighter Future</h2>
                                    <p className="text-sm text-[#1F1F1F] font-medium">At Activus, our mission goes beyond the confines of any single project. We are driven by the desire to create lasting value—not just for our clients, but for the communities we touch. We believe in building more than just infrastructure; we build relationships rooted in trust, transparency, and mutual respect. Together, we can shape a future that is not only brighter but also built to last.</p>
                                </div>
                                <div className="absolute -top-[7.3rem] left-[5px] h-20 max-sm:h-60 max-sm:hidden border-l-2 border-[#127285]"></div>
                            </div>
                        </div>
                    </div>
                    <div className="col-span-2 max-sm:col-span-1 max-sm:order-first">
                        <div className="p-4 max-sm:p-0">
                            <div className="relative overflow-hidden cursor-pointer block group w-full h-full">
                                <Image src={sec_four_img2} className="w-12/12 h-auto transition-all ease-in-out duration-700 group-hover:scale-105" loading="lazy" alt="sec_four_img2"></Image>
                            </div>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default HomeFour