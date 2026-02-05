"use client";
import React, { useEffect } from "react"
import ServicesOne from "../components/ui/services/ServicesOne"
import ServicesTwo from "../components/ui/services/ServicesTwo"
import ServicesThree from "../components/ui/services/ServicesThree"
import ServicesFour from "../components/ui/services/ServicesFour"
import ServicesFive from "../components/ui/services/ServicesFive"
import ServicesSix from "../components/ui/services/ServicesSix"
import ServicesSeven from "../components/ui/services/ServicesSeven"
import ServicesEight from "../components/ui/services/ServicesEight"
import ServicesNine from "../components/ui/services/ServicesNine"

export default function Services() {
    useEffect(() => {
        document.title = 'Activus IDB - Services';
    }, []);
    return (
        <div>
            <ServicesOne />
            <ServicesTwo />
            <ServicesThree />
            <ServicesFour />
            <ServicesFive />
            <ServicesSix />
            <ServicesSeven />
            <ServicesEight />
            <ServicesNine />
        </div>
    )
}
