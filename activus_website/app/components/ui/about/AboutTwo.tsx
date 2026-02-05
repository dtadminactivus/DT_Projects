import React from "react"
import Container from "../Container"
import Image from "next/image"
import people_img from "../../../../public/images/people-icons.png"
import about_sec2_img from "../../../../public/images/about-sec2-img.png"
import about_sec2_img2 from "../../../../public/images/about-sec-two.png"

const AboutTwo = () => {
    return (
        <div className="my-6">
            <Container>
                <div className="px-6 max-sm:px-2">
                    <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-x-6 max-sm:gap-y-6 bg-[#F1F1F1] shadow-[rgba(0,0,0,0.24)_0px_3px_8px] p-4">
                        <div>
                            {/* <div className="mt-4">
                                <Image src={people_img} className="w-36" loading="lazy" alt="people_img"></Image>
                            </div> */}
                            <h4 className="text-xl font-semibold text-[#127285] my-2">OUR STORY</h4>
                            <p className="text-sm text-black mb-2">Activus Industrial Design and Build LLP was born from a vision to create something extraordinary—a company that not only delivers innovative industrial solutions but also builds lasting relationships. Founded by Sathiya Narayanan Kannan, who brought over 30 years of industry experience, Activus began with a commitment to excellence, integrity, and a passion for pushing the boundaries of what’s possible.</p>
                            <p className="text-sm text-black">Our story is one of growth, passion, and an unwavering commitment to creating a better future through sustainable, innovative solutions. And as we look to the future, we are excited to continue this journey, building on the foundation of trust and excellence that has brought us this far.</p>
                            <h4 className="text-xl font-semibold text-[#127285] uppercase my-2">Our Team: Expertise at Every Level</h4>
                            <p className="text-sm text-black">The strength of Activus lies in the collective expertise of our team. Our professionals bring decades of experience across various industries, ensuring that every project is approached with knowledge, innovation, and a commitment to excellence. Whether its strategic consulting, project management, or technical design, our team works collaboratively to turn your vision into reality. We believe in continuous learning and growth, which empowers us to deliver solutions that not only meet but exceed expectations.</p>
                        </div>
                        {/* <div>
                            <h4 className="text-xl font-semibold text-[#127285] mb-4">OUR STORY</h4>
                            <p className="text-sm text-black mb-2">Activus Industrial Design and Build LLP was born from a vision to create something extraordinary—a company that not only delivers innovative industrial solutions but also builds lasting relationships. Founded by Sathiya Narayanan Kannan, who brought over 30 years of industry experience, Activus began with a commitment to excellence, integrity, and a passion for pushing the boundaries of what’s possible.</p>
                            <p className="text-sm text-black">Our story is one of growth, passion, and an unwavering commitment to creating a better future through sustainable, innovative solutions. And as we look to the future, we are excited to continue this journey, building on the foundation of trust and excellence that has brought us this far.</p>

                        </div> */}
                        <div className="flex justify-center items-center">
                            <Image src={about_sec2_img2} className="h-fit w-full" loading="lazy" alt="about_sec2_img2"></Image>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default AboutTwo