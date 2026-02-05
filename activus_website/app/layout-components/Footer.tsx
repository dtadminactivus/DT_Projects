import React from "react"
import Container from "../components/ui/Container"
import Image from "next/image"
import footer_logo from "../../public/images/activus-footer-logo.png"
import foot_fb_icon from "../../public/images/foot-fb-icon.png"
import foot_twitter_icon from "../../public/images/foot-twitter-icon.png"
import foot_insta_icon from "../../public/images/foo-insta-icon.png"
import foot_linkedin_icon from "../../public/images/foot-linkedin-icon.png"

const Footer = () => {
    return (
        <div className="bg-[#127285] py-4">
            <Container>
                <div className="px-8 max-sm:px-0">
                    <div className="grid grid-cols-4 max-sm:grid-cols-1 gap-x-6">
                        <div className="col-span-2 max-sm:col-span-1">
                            <div className="flex justify-start items-center">
                                <Image src={footer_logo} className="w-16" alt="footer_logo"></Image>
                                <h6 className="text-3xl text-white font-semibold">Activus</h6>
                            </div>
                            <p className="text-white font-light pl-[1.2rem] leading-8 max-sm:pl-0">At Activus, we don’t just build projects—we build futures. With a relentless commitment to quality and a passion for innovation, we’re here to turn your industrial dreams into reality. Let’s create something extraordinary together.</p>
                        </div>
                        <div className="pl-12 max-sm:pl-0">
                            <h6 className="text-lg text-white font-semibold pt-6">Our Services</h6>
                            <div className="flex flex-col gap-y-4 mt-4">
                                <a href="#ourservives" className="text-sm text-[#D1D1D1] font-normal hover:text-white transtion-all ease-in-out duration-300">Consulting & Liaison</a>
                                <a href="#ourservives" className="text-sm text-[#D1D1D1] font-normal hover:text-white transtion-all ease-in-out duration-300">Project Management Office (PMO) & Turnkey Solutions</a>
                                <a href="#ourservives" className="text-sm text-[#D1D1D1] font-normal hover:text-white transtion-all ease-in-out duration-300">Technical Consulting Services, Design & Build</a>
                            </div>
                        </div>
                        {/* <div>
                            <h6 className="text-lg text-white font-semibold pt-6">Overview</h6>
                            <div className="flex flex-col gap-y-4 mt-4">
                                <a href="#0" className="text-sm text-[#D1D1D1] font-normal hover:text-white transtion-all ease-in-out duration-300">Product & Price</a>
                                <a href="#0" className="text-sm text-[#D1D1D1] font-normal hover:text-white transtion-all ease-in-out duration-300">Price & Plans</a>
                                <a href="#0" className="text-sm text-[#D1D1D1] font-normal hover:text-white transtion-all ease-in-out duration-300">Customer & Client</a>
                            </div>
                        </div> */}
                        <div className="">
                            <h6 className="text-lg text-white font-semibold pt-6">Follow Us</h6>
                            <div className="flex justify-start gap-x-6 mt-12 max-sm:mt-6">
                                <Image src={foot_fb_icon} className="w-8" alt="foot_fb_icon"></Image>
                                <Image src={foot_twitter_icon} className="w-8" alt="foot_twitter_icon"></Image>
                                <a href="https://www.instagram.com/activusidb?igsh=MWhpMGppc3AwMDk0NA==" target="blank">
                                    <Image src={foot_insta_icon} className="w-8" alt="foot_insta_icon"></Image>
                                </a>
                                <a href="https://www.linkedin.com/company/activus-industrial-design-and-build-llp/" target="blank">
                                    <Image src={foot_linkedin_icon} className="w-8" alt="foot_linkedin_icon"></Image>
                                </a>
                            </div>
                        </div>
                    </div>
                    <hr className="w-full bg-white my-12" />
                    <div className="flex justify-between max-sm:flex-col gap-y-4 px-5 max-sm:px-0">
                        <div>
                            <h6 className="text-3xl text-white font-semibold leading-8">Subscribe to our Newsletter</h6>
                            <p className="text-sm font-light text-white mt-4">Get updated job listings weekly directly in your <br />inbox.</p>
                        </div>
                        <div>
                            <div className="flex justify-between gap-x-2">
                                <input type="email" className="w-full rounded-full py-2 px-4 bg-[rgba(255,255,255,0.25)] text-white backdrop-blur-[7px] border border-white focus:outline-none" />
                                <button className="text-base font-semibold text-[#127285] bg-white rounded-full  px-8 py-2 border border-white hover:bg-transparent hover:text-white transition-all ease-in-out duration-300">Subscribe</button>
                            </div>
                            <p className="text-xs text-white font-normal leading-6 mt-4">By submitting your email address, you agree to receive Remote Nomads monthly <br className="max-sm:hidden" /> newsletter. For more information, please read our privacy policy You can always <br className="max-sm:hidden" /> withdraw your consent.</p>
                        </div>
                    </div>
                    <hr className="w-full bg-white mt-12" />
                    <p className="text-sm text-white font-normal text-center pt-12 pb-8">Copyright © 2024 ACTIVUS All Rights Reserved</p>
                </div>
            </Container>
        </div>
    )
}

export default Footer