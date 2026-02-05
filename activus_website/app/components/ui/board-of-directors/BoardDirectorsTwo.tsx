import React from "react"
import Container from "../Container"
import Image from "next/image"
import founder_img from "../../../../public/images/founder-one.png"
import founder_img1 from "../../../../public/images/founder-one1.png"

const BoardDirectorsTwo = () => {
    return (
        <>

            <h1 className="text-6xl font-semibold leading-[4rem] text-[#127285] text-center max-sm:text-5xl max-sm:mb-4" id="founder">Our Founder</h1>

            <Container>
                <div className="max-w-7xl w-full mx-auto px-36 max-sm:max-w-full max-sm:px-2">
                    <div className="flex justify-center min-h-screen pt-12 max-sm:flex-col max-sm:pt-0">
                        {/* Left side: Sticky photo */}
                        <div className="w-1/3 sticky top-9 h-screen flex items-center justify-center max-sm:w-full max-sm:static max-sm:justify-start max-sm:items-start max-sm:h-auto">
                            <div className="bg-[#127285] p-4 h-fit max-sm:h-fit rounded-md">
                                <Image src={founder_img1} className="" alt="founder_img1"></Image>
                                <h4 className="text-xl font-bold text-white my-4">Sathya Narayanan Kannan</h4>
                                <span className="text-base font-light text-white">Founder, Chairman, and Managing Director of Activus Industrial Design & Build</span>
                            </div>
                        </div>

                        {/* Right side: Scrollable content */}
                        <div className="w-2/3 px-8 overflow-y-auto max-sm:w-full max-sm:px-0">
                            <div className="space-y-8">
                                <section className="p-6 max-sm:px-2">
                                    <h2 className="text-2xl font-bold text-[#127285] mb-4">Sathya Narayanan Kannan:</h2>
                                    <h3 className="text-xl font-semibold text-gray-600 mb-4">Founder, Chairman, and Managing Director of Activus Industrial Design & Build</h3>
                                    <p className="font-medium mb-4">
                                        Sathya Narayanan Kannan is the visionary Founder, Chairman, and Managing Director of Activus Industrial Design & Build, a leading firm specializing in the full lifecycle of industrial projects, offering end-to-end solutions from concept to completion. With a distinguished career spanning over 28 years, Sathya has established himself as a pioneering figure in industrial and project management.</p>
                                    <h3 className="text-xl font-semibold text-gray-600 mb-4">Educational Background</h3>
                                    <p className="font-medium mb-4">
                                        Sathya’s journey began with a strong academic foundation. He earned a Bachelor’s degree in Chemical Engineering
                                        from Annamalai University, where he was part of the 50th Batch. Driven by a passion for continuous learning,
                                        he pursued a Master of Science in Information Technology from Bharathidasan University, followed by an MBA in
                                        Pharmaceutical Management from Narsee Monjee Institute of Management Studies. Sathya further enhanced his expertise
                                        in digital transformation through a program at the prestigious Indian Institute of Management Kozhikode.
                                    </p>
                                    <h3 className="text-xl font-semibold text-gray-600 mb-4">Professional Experience</h3>
                                    <p className="font-medium mb-4">
                                        Sathya’s career is marked by leadership roles in several high-profile companies. His early career involved significant
                                        stints at Shasun Chemicals and Drugs, Sun Pharmaceutical Industries, and Sami Labs, where he gained invaluable experience
                                        across a range of projects, including nutraceutical projects. His strategic acumen then led him to Dr. Reddy’s Laboratories,
                                        where he served as Deputy Manager, overseeing critical API and HPAI projects.
                                    </p>
                                    <p className="font-medium mb-4">
                                        In 2010, Sathya took on a pivotal role as General Manager at Glochem Industries before joining Hindustan Coca-Cola Beverages
                                        as the National Head of Land Line Engineering and Special Projects. His decade-and-a-half-long tenure at Coca-Cola was distinguished
                                        by the successful management of large-scale industrial Greenfield projects, land acquisitions, and infrastructure development
                                        across multiple regions, significantly contributing to the company’s manufacturing capacity.
                                    </p>
                                    <h3 className="text-xl font-semibold text-[#127285] mb-4">Activus Industrial Design & Build</h3>
                                    <p className="font-medium mb-4">
                                        In 2024, driven by his extensive experience and vision for innovative industrial solutions,
                                        Sathya founded Activus Industrial Design & Build. The firm specializes in providing a comprehensive
                                        range of services, including consulting, design, liaison, manufacturing, and project validation,
                                        catering to diverse industries.</p>
                                    <p className="font-medium mb-4">
                                        Under his leadership, Activus quickly became a trusted name in the industry, known for its commitment
                                        to excellence and customer-centric approach. Sathya’s hands-on involvement and strategic direction
                                        continue to drive the company’s growth, positioning Activus as a leader in the industrial design and build sector.
                                    </p>
                                    <h3 className="text-xl font-semibold text-gray-600 mb-4">Expertise and Major Projects</h3>
                                    <p className="font-medium mb-4">Sathya’s expertise spans greenfield and brownfield projects, land acquisition, and special projects, particularly
                                        in the non-alcoholic beverages and pharmaceutical sectors. He has successfully overseen projects valued at nearly $2 billion, with experience
                                        managing high-speed beverage lines and leading large-scale land acquisition efforts across India and neighboring countries.
                                    </p>
                                    <p className="font-medium mb-4">Sathya’s strategic vision, coupled with his extensive experience, positions him as a key influencer
                                        in the industry, driving innovation and setting new benchmarks for industrial projects.</p>
                                    <p className="font-medium mb-4">For more information, connect with <a href="https://www.linkedin.com/in/Sathiya7403/" className="text-gray-600 hover:text-[#127285] transition-all ease-in-out duration-300" target="blank">Sathiya Narayanan Kannan</a> on LinkedIn.</p>
                                </section>

                            </div>
                        </div>
                    </div>
                </div>
            </Container>
        </>
    )
}

export default BoardDirectorsTwo