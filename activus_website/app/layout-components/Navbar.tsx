"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AiOutlineClose } from "react-icons/ai";
import Image from "next/image";
import activus_logo from "../../public/images/activus-logo2.png"
import activus_logo3 from "../../public/images/activus-logo3.png"
import activus_logo4 from "../../public/images/activus-logo4.png"
import activus_logo5 from "../../public/images/activus-logo5.png"

const Navbar = () => {

    const navigation = [
        {
            title: "Home",
            href: {
                pathname: "/",
                query: "",
            },
        },
        {
            title: "About",
            href: {
                pathname: "/about",
                query: "",
            },
        },
        {
            title: "Services",
            href: {
                pathname: "/services",
                query: "",
            },
        },
    ];

    const navigation2 = [
        {
            title: "Company Purpose",
            href: {
                pathname: "/board-of-directors#company-purpose",
                query: "",
            },
        },
        {
            title: "Vision",
            href: {
                pathname: "/board-of-directors#company-vision",
                query: "",
            },
        },
        {
            title: "Our Founder",
            href: {
                pathname: "/board-of-directors#founder",
                query: "",
            },
        },
        {
            title: "Leadership",
            href: {
                pathname: "/#leadership",
                query: "",
            },
        }
    ]

    const navigation3 = [
        {
            title: "Careers",
            href: {
                pathname: "/careers",
                query: "",
            },
        },
        {
            title: "Contact",
            href: {
                pathname: "/#contact",
                query: "",
            },
        },
        {
            title: "Client Portal",
            href: {
                pathname: "https://rfp.ssws.site/",
                query: "",
            },
        }
    ]

    // const navigation4 = [
    //     {
    //         title: "AIDB - RFP",
    //         href: {
    //             pathname: "https://rfp.ssws.site/",
    //             query: "",
    //         },
    //     },
    // ]

    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const [isDropdownOpen2, setIsDropdownOpen2] = useState(false);

    const [menuOpen, setMenuOpen] = useState(false);

    const [menuOpen2, setMenuOpen2] = useState(false);

    const [header, setHeader] = useState(false);

    const scrollHeader = () => {
        if (window.scrollY >= 20) {
            setHeader(true);
        } else {
            setHeader(false);
        }
    };

    useEffect(() => {
        window.addEventListener("scroll", scrollHeader);

        return () => {
            window.addEventListener("scroll", scrollHeader);
        };
    }, []);

    const handleDropdownToggle = () => {
        setIsDropdownOpen(!isDropdownOpen);
    };

    const handleNav = () => {
        setMenuOpen(!menuOpen);
    };

    const handleLinkClick = () => {
        setMenuOpen(false); // Close the menu when a link is clicked
        setIsDropdownOpen(false);
    };

    const handleDropdownToggle2 = () => {
        setIsDropdownOpen2(!isDropdownOpen2);
    };

    const handleLinkClick2 = () => {
        setMenuOpen2(false); // Close the menu when a link is clicked
        setIsDropdownOpen2(false);
    };

    return (
        <>
            <div
                className="top-2 fixed w-full px-6 max-sm:px-2 h-16 transition-all ease-in-out duration-500 max-sm:h-20 z-[1]"
            >
                <div className={`shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] backdrop-blur-[7px] rounded-[5px] border-[4px] border-[rgba(255,255,255,0.18)] px-8 max-sm:px-2 h-full w-full transition-all ease-in-out duration-300 max-sm:pl-0 ${header ? "bg-[#132424ad]" : "bg-[rgba(255,255,255,0.25)]"
                    }`}>
                    <div className="flex justify-between items-center h-full">
                        <ul className="hidden max-sm:block">
                            <li>
                                <div>
                                    <Image src={activus_logo3} className="h-[4.5rem] w-fit" alt="activus_logo3"></Image>
                                </div>
                            </li>
                        </ul>
                        <ul>
                            <li>
                                <div onClick={handleNav} className="cursor-pointer">
                                    <div className="flex justify-between items-center gap-x-2">
                                        {/* <span className="text-[15px] text-white tracking-[.5rem]">MENU</span> */}
                                        <svg width="28" height="28" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M3 18H33M13 33H33M3 3H23" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    </div>
                                </div>
                            </li>
                        </ul>
                        <ul className="max-sm:hidden">
                            <li>
                                <Image src={activus_logo5} className="h-16 w-fit block max-sm:hidden" loading="lazy" alt="activus_logo5"></Image>
                            </li>
                        </ul>
                        <div className="hidden sm:flex">
                            <ul className="hidden sm:flex gap-x-14">
                                <li>
                                    <div className="btn-wrap cursor-pointer">
                                        <svg width="28" height="28" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M15.8008 15.5L12.8008 12.5" stroke="white" strokeLinecap="square" />
                                            <circle cx="6.80078" cy="6.5" r="6" stroke="white" />
                                        </svg>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>

                </div>
            </div>
            <div
                className={
                    menuOpen
                        ? "fixed left-0 top-0 w-[30%] max-sm:w-[75%] h-screen bg-[#ffffff] py-10 px-8 ease-in duration-500 shadow-lg z-[1] overflow-y-scroll"
                        : "fixed left-[-100%] top-0 py-10 px-8 w-[35%] max-sm:w-[75%] h-screen ease-in duration-500 shadow-lg overflow-y-scroll"
                }
            >
                <div className="flex w-full items-center justify-end">
                    <div onClick={handleNav} className="cursor-pointer">
                        <AiOutlineClose size={35} />
                    </div>
                </div>
                <div>
                    <Image src={activus_logo5} className="h-fit w-fit mb-4" loading="lazy" alt="activus_logo5"></Image>
                </div>
                <div className="flex-col py-4">
                    <ul className="flex flex-col gap-y-9">
                        {navigation.map((menu, index) => (
                            <li className="nav__item" key={index}>
                                <Link
                                    className="hover:text-[#127285] text-[18px] uppercase font-light transition-all ease-in-out duration-500 focus:text-[#127285]"
                                    href={menu.href.pathname}
                                    onClick={handleLinkClick} // Close the menu when a link is clicked
                                >
                                    {menu.title}
                                </Link>
                            </li>
                        ))}
                        <ul className="nav">
                            <li className="nav__item flex flex-col justify-start items-start gap-y-4">
                                <button
                                    className="hover:text-[#127285] text-[18px] uppercase font-light transition-all ease-in-out duration-500 focus:text-[#127285]"
                                    onClick={handleDropdownToggle}
                                >
                                    Who we are
                                </button>

                                {isDropdownOpen && (
                                    <ul className="dropdown list-disc flex flex-col gap-y-4 pl-6">
                                        {navigation2.map((menu, index) => (
                                            <li className="nav__item" key={index}>
                                                <Link
                                                    className="hover:text-[#127285] text-[16px] uppercase font-light transition-all ease-in-out duration-500 focus:text-[#127285]"
                                                    href={menu.href.pathname}
                                                    onClick={handleLinkClick}
                                                >
                                                    {menu.title}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        </ul>
                        {navigation3.map((menu, index) => (
                            <li className="nav__item" key={index}>
                                <Link
                                    className="hover:text-[#127285] text-[18px] uppercase font-light transition-all ease-in-out duration-500 focus:text-[#127285]"
                                    href={menu.href.pathname}
                                    onClick={handleLinkClick} // Close the menu when a link is clicked
                                >
                                    {menu.title}
                                </Link>
                            </li>
                        ))}
                        {/* <ul className="nav">
                            <li className="nav__item flex flex-col justify-start items-start gap-y-4">
                                <button
                                    className="hover:text-[#127285] text-[18px] uppercase font-light transition-all ease-in-out duration-500 focus:text-[#127285]"
                                    onClick={handleDropdownToggle2}
                                >
                                    Projects
                                </button>

                                {isDropdownOpen2 && (
                                    <ul className="dropdown list-disc flex flex-col gap-y-4 pl-6">
                                        {navigation4.map((menu, index) => (
                                            <li className="nav__item" key={index}>
                                                <Link
                                                    className="hover:text-[#127285] text-[16px] uppercase font-light transition-all ease-in-out duration-500 focus:text-[#127285]"
                                                    href={menu.href.pathname}
                                                    onClick={handleLinkClick2}
                                                    target="_blank"
                                                >
                                                    {menu.title}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        </ul> */}
                    </ul>
                </div>
            </div>
        </>
    )
}

export default Navbar