import React from "react"
import Container from "../Container"
import Link from "next/link"
import Image from "next/image"
import kanasu_homes_img from "../../../../public/images/kanasu-homes-img2.png"
import kanasu_ventrures_img from "../../../../public/images/kanasu-ventures-img.png"

const HomeOne = () => {
    return (
        <>
            <div className="bg-[url('/images/hero-bg-img.png')] bg-cover bg-center h-screen bg-no-repeat grid items-center justify-center px-6 max-sm:px-4 pt-26">
                <Container>
                    <div className="flex flex-col items-center justify-center gap-x-6">
                        <h1 className="text-5xl max-sm:text-4xl max-sm:leading-[3.5rem] font-bold text-white text-center leading-normal max-sm:mt-16">Welcome to Activus Industrial Design and <br className="max-sm:hidden" /> Build</h1>
                        <h2 className="text-2xl font-medium text-white text-center leading-[2.3rem] my-2">Your Trusted Partner for Industrial Design and Build Projects</h2>
                        <p className="text-base font-medium text-white text-center leading-[2.3rem] my-2">We at Activus Work, Collaborate and Partner to Provide One Stop Solution for Industrial Projects from Concept to Validation</p>
                        <div className="flex justify-center">
                            <button className="bg-[#127285] px-6 py-2 text-white font-medium text-base rounded hover:bg-transparent transition-all ease-in-out duration-300 border-[1.5px] border-[#127285]">View all projects</button>
                        </div>
                    </div>
                </Container>
            </div>

            <div className="flex justify-center text-white relative bottom-8 max-sm:flex-col gap-y-4 max-sm:hidden">
                <div className="bg-[#127285] flex justify-center items-center gap-x-8 px-4 py-2 rounded-md max-sm:flex-col gap-y-4">
                    <Link href="/about" className="flex justify-between items-center gap-x-4">
                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M18 0.5C17.25 0.5 16.75 1 16.75 1.75V8C16.75 8.75 17.25 9.25 18 9.25C18.75 9.25 19.25 8.75 19.25 8V1.75C19.25 1 18.75 0.5 18 0.5Z"
                                fill="white" />
                            <path
                                d="M7.375 5.625C6.875 5.125 6.125 5.125 5.625 5.625C5.125 6.125 5.125 6.875 5.625 7.375L10 11.75C10.25 12 10.625 12.125 10.875 12.125C11.125 12.125 11.5 12 11.75 11.75C12.25 11.25 12.25 10.5 11.75 10L7.375 5.625Z"
                                fill="white" />
                            <path
                                d="M9.25 18C9.25 17.25 8.75 16.75 8 16.75H1.75C1 16.75 0.5 17.25 0.5 18C0.5 18.75 1 19.25 1.75 19.25H8C8.75 19.25 9.25 18.75 9.25 18Z"
                                fill="white" />
                            <path
                                d="M10 24.1247L5.625 28.4997C5.125 28.9997 5.125 29.7497 5.625 30.2497C5.875 30.4997 6.25 30.6247 6.5 30.6247C6.75 30.6247 7.125 30.4997 7.375 30.2497L11.75 25.8747C12.25 25.3747 12.25 24.6247 11.75 24.1247C11.25 23.6247 10.5 23.7497 10 24.1247Z"
                                fill="white" />
                            <path
                                d="M18 26.75C17.25 26.75 16.75 27.25 16.75 28V34.25C16.75 35 17.25 35.5 18 35.5C18.75 35.5 19.25 35 19.25 34.25V28C19.25 27.25 18.75 26.75 18 26.75Z"
                                fill="white" />
                            <path
                                d="M26 24.125C25.5 23.625 24.75 23.625 24.25 24.125C23.75 24.625 23.75 25.375 24.25 25.875L28.625 30.25C28.875 30.5 29.25 30.625 29.5 30.625C29.75 30.625 30.125 30.5 30.375 30.25C30.875 29.75 30.875 29 30.375 28.5L26 24.125Z"
                                fill="white" />
                            <path
                                d="M34.25 16.75H28C27.25 16.75 26.75 17.25 26.75 18C26.75 18.75 27.25 19.25 28 19.25H34.25C35 19.25 35.5 18.75 35.5 18C35.5 17.25 35 16.75 34.25 16.75Z"
                                fill="white" />
                            <path
                                d="M25.125 12.125C25.5 12.125 25.75 12 26 11.75L30.375 7.375C30.875 6.875 30.875 6.125 30.375 5.625C29.875 5.125 29.125 5.125 28.625 5.625L24.25 10C23.75 10.5 23.75 11.25 24.25 11.75C24.375 12 24.75 12.125 25.125 12.125Z"
                                fill="white" />
                        </svg>
                        <p>About</p>
                    </Link>
                    <span className="text-[2rem] font-thin max-sm:hidden">/</span>
                    <Link href="/services" className="flex justify-between items-center gap-x-4">
                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M18 0.5C17.25 0.5 16.75 1 16.75 1.75V8C16.75 8.75 17.25 9.25 18 9.25C18.75 9.25 19.25 8.75 19.25 8V1.75C19.25 1 18.75 0.5 18 0.5Z"
                                fill="white" />
                            <path
                                d="M7.375 5.625C6.875 5.125 6.125 5.125 5.625 5.625C5.125 6.125 5.125 6.875 5.625 7.375L10 11.75C10.25 12 10.625 12.125 10.875 12.125C11.125 12.125 11.5 12 11.75 11.75C12.25 11.25 12.25 10.5 11.75 10L7.375 5.625Z"
                                fill="white" />
                            <path
                                d="M9.25 18C9.25 17.25 8.75 16.75 8 16.75H1.75C1 16.75 0.5 17.25 0.5 18C0.5 18.75 1 19.25 1.75 19.25H8C8.75 19.25 9.25 18.75 9.25 18Z"
                                fill="white" />
                            <path
                                d="M10 24.1247L5.625 28.4997C5.125 28.9997 5.125 29.7497 5.625 30.2497C5.875 30.4997 6.25 30.6247 6.5 30.6247C6.75 30.6247 7.125 30.4997 7.375 30.2497L11.75 25.8747C12.25 25.3747 12.25 24.6247 11.75 24.1247C11.25 23.6247 10.5 23.7497 10 24.1247Z"
                                fill="white" />
                            <path
                                d="M18 26.75C17.25 26.75 16.75 27.25 16.75 28V34.25C16.75 35 17.25 35.5 18 35.5C18.75 35.5 19.25 35 19.25 34.25V28C19.25 27.25 18.75 26.75 18 26.75Z"
                                fill="white" />
                            <path
                                d="M26 24.125C25.5 23.625 24.75 23.625 24.25 24.125C23.75 24.625 23.75 25.375 24.25 25.875L28.625 30.25C28.875 30.5 29.25 30.625 29.5 30.625C29.75 30.625 30.125 30.5 30.375 30.25C30.875 29.75 30.875 29 30.375 28.5L26 24.125Z"
                                fill="white" />
                            <path
                                d="M34.25 16.75H28C27.25 16.75 26.75 17.25 26.75 18C26.75 18.75 27.25 19.25 28 19.25H34.25C35 19.25 35.5 18.75 35.5 18C35.5 17.25 35 16.75 34.25 16.75Z"
                                fill="white" />
                            <path
                                d="M25.125 12.125C25.5 12.125 25.75 12 26 11.75L30.375 7.375C30.875 6.875 30.875 6.125 30.375 5.625C29.875 5.125 29.125 5.125 28.625 5.625L24.25 10C23.75 10.5 23.75 11.25 24.25 11.75C24.375 12 24.75 12.125 25.125 12.125Z"
                                fill="white" />
                        </svg>
                        <p>Services</p>
                    </Link>
                    <span className="text-[2rem] font-thin max-sm:hidden">/</span>
                    <Link href="/#contact" className="flex justify-between items-center gap-x-4">
                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M18 0.5C17.25 0.5 16.75 1 16.75 1.75V8C16.75 8.75 17.25 9.25 18 9.25C18.75 9.25 19.25 8.75 19.25 8V1.75C19.25 1 18.75 0.5 18 0.5Z"
                                fill="white" />
                            <path
                                d="M7.375 5.625C6.875 5.125 6.125 5.125 5.625 5.625C5.125 6.125 5.125 6.875 5.625 7.375L10 11.75C10.25 12 10.625 12.125 10.875 12.125C11.125 12.125 11.5 12 11.75 11.75C12.25 11.25 12.25 10.5 11.75 10L7.375 5.625Z"
                                fill="white" />
                            <path
                                d="M9.25 18C9.25 17.25 8.75 16.75 8 16.75H1.75C1 16.75 0.5 17.25 0.5 18C0.5 18.75 1 19.25 1.75 19.25H8C8.75 19.25 9.25 18.75 9.25 18Z"
                                fill="white" />
                            <path
                                d="M10 24.1247L5.625 28.4997C5.125 28.9997 5.125 29.7497 5.625 30.2497C5.875 30.4997 6.25 30.6247 6.5 30.6247C6.75 30.6247 7.125 30.4997 7.375 30.2497L11.75 25.8747C12.25 25.3747 12.25 24.6247 11.75 24.1247C11.25 23.6247 10.5 23.7497 10 24.1247Z"
                                fill="white" />
                            <path
                                d="M18 26.75C17.25 26.75 16.75 27.25 16.75 28V34.25C16.75 35 17.25 35.5 18 35.5C18.75 35.5 19.25 35 19.25 34.25V28C19.25 27.25 18.75 26.75 18 26.75Z"
                                fill="white" />
                            <path
                                d="M26 24.125C25.5 23.625 24.75 23.625 24.25 24.125C23.75 24.625 23.75 25.375 24.25 25.875L28.625 30.25C28.875 30.5 29.25 30.625 29.5 30.625C29.75 30.625 30.125 30.5 30.375 30.25C30.875 29.75 30.875 29 30.375 28.5L26 24.125Z"
                                fill="white" />
                            <path
                                d="M34.25 16.75H28C27.25 16.75 26.75 17.25 26.75 18C26.75 18.75 27.25 19.25 28 19.25H34.25C35 19.25 35.5 18.75 35.5 18C35.5 17.25 35 16.75 34.25 16.75Z"
                                fill="white" />
                            <path
                                d="M25.125 12.125C25.5 12.125 25.75 12 26 11.75L30.375 7.375C30.875 6.875 30.875 6.125 30.375 5.625C29.875 5.125 29.125 5.125 28.625 5.625L24.25 10C23.75 10.5 23.75 11.25 24.25 11.75C24.375 12 24.75 12.125 25.125 12.125Z"
                                fill="white" />
                        </svg>
                        <p>Contact</p>
                    </Link>
                </div>
            </div>

            <div className="bg-[#127285] py-6 flex justify-center">
                <Container>
                    {/* <div className="grid grid-cols-2 gap-x-8">
                        <div className="flex justify-between items-center gap-x-2 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] backdrop-blur-[4px] rounded-[5px] border-[2px] border-[rgba(255,255,255,0.18)] p-2">
                            <div>
                                <Image src={kanasu_homes_img} className="" loading="lazy" alt="kanasu_homes_img"></Image>
                            </div>
                            <div>
                                <h6 className="text-base font-semibold text-white">Kanasu Homes</h6>
                                <span className="text-sm font-normal text-white">Bengaluru</span>
                            </div>
                        </div>
                        <div className="flex justify-between items-center gap-x-4 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] backdrop-blur-[4px] rounded-[5px] border-[2px] border-[rgba(255,255,255,0.18)] p-2">
                            <div>
                                <Image src={kanasu_ventrures_img} className="" loading="lazy" alt="kanasu_ventrures_img"></Image>
                            </div>
                            <div>
                                <h6 className="text-base font-semibold text-white">Kanasu Ventures</h6>
                                <span className="text-sm font-normal text-white">Chennai</span>
                            </div>
                        </div>
                    </div> */}

                    <div>
                        <h3 className="text-3xl font-semibold text-white text-center mb-4">Our Project Life Cycle Supply & Services</h3>
                        <p className="text-lg font-medium text-white text-center mb-2">Consult, Design & Build, Liaise, Manufacture, Test, Commission, and Validation Services</p>
                    </div>
                </Container>
            </div>
        </>
    )
}

export default HomeOne