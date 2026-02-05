"use client"
import React, { useEffect } from "react"
import CarreersOne from "../components/ui/careers/CarreersOne"
import CareersTwo from "../components/ui/careers/CareersTwo"

export default function Careers() {
    useEffect(() => {
        document.title = 'Activus IDB - Careers';
    }, []);
    return (
        <div>
            <CarreersOne />
            <CareersTwo />
        </div>
    )
}
