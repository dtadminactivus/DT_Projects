import React from "react"
import Container from "../Container"
import Image from "next/image"
import people_img from "../../../../public/images/people-icons.png"

const CarreersOne = () => {
    return (
        <div className="bg-[url('/images/careers-bg.png')] bg-cover bg-[top_center] min-h-[80vh] bg-no-repeat grid items-center justify-center px-6 max-sm:px-4 max-sm:pt-16">
            <Container className="flex flex-col items-center gap-y-6 mt-6">
                <span className="text-base font-medium text-white text-center">We’re hiring!</span>
                <h1 className="text-6xl max-sm:text-[3rem] font-bold leading-[4.2rem] text-white text-center">Join Us in Building <br className="max-sm:hidden" /> the Future</h1>
                {/* <span className="text-2xl font-semibold text-white text-center">One Stop Solution for Industrial Projects</span> */}
                <span className="text-base font-medium text-white text-center">Join skilled professionals shaping the future. Find job opportunities that match <br className="max-sm:hidden" /> your expertise and help build stronger communities with us</span>
                <div className="flex justify-evenly items-center">
                    <Image src={people_img} className=" w-32" loading="lazy" alt="people_img"></Image>
                </div>
            </Container>
        </div>
    )
}

export default CarreersOne