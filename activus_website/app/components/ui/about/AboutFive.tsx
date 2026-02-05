"use client";
import React from "react"
import EmblaCarousel2 from '../EmblaCarousel2'
import { EmblaOptionsType } from 'embla-carousel'
import Container from "../Container";

const OPTIONS: EmblaOptionsType = { loop: true }
const SLIDE_COUNT = 3
const SLIDES = Array.from(Array(SLIDE_COUNT).keys())

const AboutFive = () => {
    return (
        <div className="bg-[#127285] py-8" id="leadership">
            <Container>
                <div>
                    <div className="max-w-[70rem] mx-auto mb-8">
                        <h3 className="text-2xl text-white font-normal mb-4">MEET OUR TEAM</h3>
                        <h4 className="text-2xl text-white font-bold my-2">BEHIND EVERY SUCCESSFUL INVESTMENT, THERE <br /> A DEDICATED TEAM OF EXPERTS.</h4>
                    </div>
                    <EmblaCarousel2 slides={SLIDES} options={OPTIONS} />
                </div>
            </Container>
        </div>
    )
}

export default AboutFive