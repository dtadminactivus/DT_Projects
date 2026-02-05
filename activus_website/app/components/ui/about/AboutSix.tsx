import React from "react"
import Container from "../Container"
import Image from "next/image"
import Link from "next/link"
import sec6_about_img from "../../../../public/images/about-sec6-img.png"

const AboutSix = () => {
    return (
        <div className="my-20">
            <Container>
                <div className="grid grid-cols-2 max-sm:grid-cols-1 items-center gap-x-6">
                    <div className="p-4 flex justify-center">
                        <div className="relative overflow-hidden w-full h-full flex justify-center">
                            <Image src={sec6_about_img} className="w-8/12 cursor-pointer transition-all ease-in-out duration-700 hover:scale-105" alt="sec6_about_img"></Image>
                        </div>
                    </div>
                    <div className="p-4">
                        <h5 className="text-3xl text-[#127285] font-semibold">Join the Activus Team!</h5>
                        <p className="text-base text-black font-medium mt-6">At Activus, we believe that our people are our greatest asset. We are always looking for passionate, talented individuals who are eager to make a difference. When you join Activus, you become part of a dynamic, innovative team dedicated to excellence and continuous improvement. Here, you will have the opportunity to grow your skills, take on exciting challenges, and contribute to projects that have a lasting impact. Together, we can achieve extraordinary things.</p>
                        <Link href="/#contact">
                            <button className="flex justify-center items-center gap-x-2 rounded-lg bg-[#127285] border border-[#127285] hover:bg-transparent text-white group hover:text-[#127285] transition-all ease-in-out duration-300 p-3 px-7 mt-4">
                                Join Us
                                <svg width="23" height="16" viewBox="0 0 23 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path className="group-hover:fill-[#127285] transition-all ease-in-out duration-300" d="M13.4507 2.21641C13.2299 1.97945 13.1096 1.66604 13.1154 1.34221C13.1211 1.01837 13.2523 0.709396 13.4813 0.480374C13.7103 0.251353 14.0193 0.120166 14.3431 0.114453C14.667 0.108739 14.9804 0.228944 15.2173 0.449744L21.884 7.11641C22.1181 7.35079 22.2496 7.66849 22.2496 7.99974C22.2496 8.331 22.1181 8.6487 21.884 8.88308L15.2173 15.5497C15.1029 15.6726 14.9649 15.7711 14.8115 15.8394C14.6582 15.9077 14.4927 15.9444 14.3249 15.9474C14.157 15.9504 13.9903 15.9195 13.8347 15.8566C13.679 15.7937 13.5376 15.7002 13.4189 15.5815C13.3002 15.4628 13.2066 15.3214 13.1438 15.1657C13.0809 15.0101 13.05 14.8434 13.053 14.6755C13.056 14.5077 13.0927 14.3422 13.161 14.1888C13.2293 14.0355 13.3278 13.8975 13.4507 13.7831L17.984 9.24974H1.83398C1.50246 9.24974 1.18452 9.11805 0.950101 8.88363C0.71568 8.64921 0.583984 8.33127 0.583984 7.99974C0.583984 7.66822 0.71568 7.35028 0.950101 7.11586C1.18452 6.88144 1.50246 6.74974 1.83398 6.74974H17.984L13.4507 2.21641Z" fill="white" />
                                </svg>
                            </button>
                        </Link>
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default AboutSix