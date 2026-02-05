"use client";
import React, { useEffect } from "react"
import AboutOne from "../components/ui/about/AboutOne"
import AboutTwo from "../components/ui/about/AboutTwo"
import AboutThree from "../components/ui/about/AboutThree"
import AboutFour from "../components/ui/about/AboutFour"
import AboutFive from "../components/ui/about/AboutFive"
import AboutSix from "../components/ui/about/AboutSix"

export default function About() {
    useEffect(() => {
        document.title = 'Activus IDB - About';
    }, []);
    return (
        <div>
            <AboutOne />
            <AboutTwo />
            <AboutThree />
            <AboutFour />
            {/* <AboutFive /> */}
            <AboutSix />
        </div>
    )
}
