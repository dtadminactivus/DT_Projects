import React from "react"
import Container from "../Container"

const AboutOne = () => {
    return (
        <div className="bg-[url('/images/about-bg.png')] bg-cover bg-center min-h-svh bg-no-repeat grid items-center justify-center px-6 max-sm:px-4 max-sm:pb-4 max-sm:pt-[7rem]">
            <Container className="flex flex-col items-center gap-y-8 mt-6">
                <h1 className="text-6xl font-bold leading-[3rem] text-white text-center">About Us</h1>
                <span className="text-lg font-medium text-white leading-10 text-center">At Activus Industrial Design and Build LLP, we believe in creating a future where innovation meets excellence. <br className="max-sm:hidden" /> As a one-stop solution provider for industrial projects, we guide our clients from concept to completion, ensuring that every project <br className="max-sm:hidden" /> is executed with precision, quality, and a deep understanding of the unique needs of each industry we serve.</span>
                {/* <div className="bg-[rgba(255,255,255,0.25)] backdrop-blur-[7px] rounded-[5px] border-[1px] border-[rgba(255,255,255,0.18)] grid grid-cols-3 max-sm:grid-cols-1 gap-x-4 max-sm:gap-y-4 max-sm:w-full px-4 py-6">
                    <div className="flex flex-col items-center">
                        <span className="text-4xl text-white font-medium">400+</span>
                        <span className="text-base font-normal text-white">Project Complete</span>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-4xl text-white font-medium">600+</span>
                        <span className="text-base font-normal text-white">Satisfied Clients</span>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-4xl text-white font-medium">100+</span>
                        <span className="text-base font-normal text-white">Unique Styles</span>
                    </div>
                </div> */}
            </Container>
        </div>
    )
}

export default AboutOne