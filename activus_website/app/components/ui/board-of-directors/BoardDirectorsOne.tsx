import React from "react"
import Container from "../Container"

const BoardDirectorsOne = () => {
    return (
        <div>
            <div className="bg-[url('/images/company-purpose-bg1.png')] bg-cover bg-center min-h-svh bg-no-repeat flex flex-col gap-y-6 items-center justify-center px-6 max-sm:px-4 max-sm:pt-16" id="company-purpose">
                <h1 className="text-5xl max-sm:text-[2.3rem] font-bold leading-[3rem] text-white text-center">Company Purpose</h1>
                <span className="text-xl max-sm:text-base font-normal text-white text-center">Our unique combination of expertise in industrial life cycle projects—from land acquisition to commissioning, equipment <br className="max-sm:hidden" /> manufacturing, and knowledge and assurance on statutory, regulatory, and compliance services—makes organizations more <br className="max-sm:hidden" /> resilient, inspiring trust in their products, systems, services, and the world we live in.</span>
            </div>

            <div className="bg-[#127285] py-24 grid items-center justify-center my-8" id="company-vision">
                <Container>
                    <h1 className="text-5xl font-semibold leading-[4rem] text-white text-center mb-6">Our Vision</h1>
                    <span className="text-xl font-normal text-white text-center block">“Industrial Projects One-Stop Solutions
                        Our ambition is to create a sustainable company that provides one-stop solutions for industrial projects, from land acquisition to validation.”</span>
                </Container>
            </div>

        </div>
    )
}

export default BoardDirectorsOne