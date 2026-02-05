"use client";
import React from "react"
import Container from "../Container"
import EmblaCarousel from '../EmblaCarousel'
import { EmblaOptionsType } from 'embla-carousel'

const OPTIONS: EmblaOptionsType = { loop: true }
const SLIDE_COUNT = 2
const SLIDES = Array.from(Array(SLIDE_COUNT).keys())

const HomeFive = () => {
    return (
        <div>
            <Container>
                <div>
                    <h3 className="text-4xl font-semibold text-[#127285] leading-[3rem] text-center my-12">What Our Customers <br className="max-sm:hidden" /> Say About Us</h3>
                    <div className="">
                        <EmblaCarousel slides={SLIDES} options={OPTIONS} />
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default HomeFive