import React from "react"
import { EmblaOptionsType } from 'embla-carousel'
import { DotButton, useDotButton } from './EmblaCarouselDotButton'
import useEmblaCarousel from 'embla-carousel-react'
import {
    PrevButton,
    NextButton,
    usePrevNextButtons
} from './EmblaCarouselArrowButtons'
import Image from 'next/image'
import quotation_img from "../../../public/images/quotation-img.png"
import carousel_pro_img1 from "../../../public/images/carousel-pro-img.png"
import carousel_pro_img2 from "../../../public/images/carousel-pro-img2.png"

type PropType = {
    slides: number[]
    options?: EmblaOptionsType
}

const EmblaCarousel: React.FC<PropType> = (props) => {
    const { slides, options } = props
    const [emblaRef, emblaApi] = useEmblaCarousel(options)

    const { selectedIndex, scrollSnaps, onDotButtonClick } =
        useDotButton(emblaApi)

    const {
        prevBtnDisabled,
        nextBtnDisabled,
        onPrevButtonClick,
        onNextButtonClick
    } = usePrevNextButtons(emblaApi)

    return (
        <section className="embla">
            <div className="embla__viewport" ref={emblaRef}>
                <div className="embla__container">
                    <div className="embla__slide">
                        <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-x-6">
                            <div className="bg-[#127285] p-8">
                                <div className="flex justify-start">
                                    <Image src={quotation_img} className="w-6" alt="quotation_img"></Image>
                                </div>
                                <div>
                                    <p className="text-sm text-white leading-7 mt-7">Working with your design team was an absolute pleasure. The attention to detail and creativity exceeded my expectations.  Thank you for making my home beautiful!</p>
                                    <div className="flex justify-start items-center gap-x-4 my-6">
                                        <div>
                                            <Image src={carousel_pro_img1} className="w-12" alt="carousel_pro_img1"></Image>
                                        </div>
                                        <div>
                                            <h6 className="text-base text-white">Nitesh Kumar</h6>
                                            <p className="text-sm text-[#D1D1D1]">India</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-[#127285] p-8 max-sm:hidden">
                                <div className="flex justify-start">
                                    <Image src={quotation_img} className="w-6" alt="quotation_img"></Image>
                                </div>
                                <div className="">
                                    <p className="text-sm text-white leading-7 mt-7">Exceptional service! From the initial consultation to the final reveal, your team demonstrated professionalism and a keen eye for design. Highly recommend!</p>
                                    <div className="flex justify-start items-center gap-x-4 my-6">
                                        <div>
                                            <Image src={carousel_pro_img2} className="w-12" alt="carousel_pro_img2"></Image>
                                        </div>
                                        <div>
                                            <h6 className="text-base text-white">Naveen</h6>
                                            <p className="text-sm text-[#D1D1D1]">India</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="embla__slide">
                        <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-x-6">
                            <div className="bg-[#127285] p-8">
                                <div className="flex justify-start">
                                    <Image src={quotation_img} className="w-6" alt="quotation_img"></Image>
                                </div>
                                <div className="">
                                    <p className="text-sm text-white leading-7 mt-7">Working with your design team was an absolute pleasure. The attention to detail and creativity exceeded my expectations.  Thank you for making my home beautiful!</p>
                                    <div className="flex justify-start items-center gap-x-4 my-6">
                                        <div>
                                            <Image src={carousel_pro_img1} className="w-12" alt="carousel_pro_img1"></Image>
                                        </div>
                                        <div>
                                            <h6 className="text-base text-white">Sophie Carter</h6>
                                            <p className="text-sm text-[#D1D1D1]">New York, USA</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-[#127285] p-8 max-sm:hidden">
                                <div className="flex justify-start">
                                    <Image src={quotation_img} className="w-6" alt="quotation_img"></Image>
                                </div>
                                <div>
                                    <p className="text-sm text-white leading-7 mt-7">Exceptional service! From the initial consultation to the final reveal, your team demonstrated professionalism and a keen eye for design. Highly recommend!</p>
                                    <div className="flex justify-start items-center gap-x-4 my-6">
                                        <div>
                                            <Image src={carousel_pro_img2} className="w-12" alt="carousel_pro_img2"></Image>
                                        </div>
                                        <div>
                                            <h6 className="text-base text-white">Sophie Carter</h6>
                                            <p className="text-sm text-[#D1D1D1]">New York, USA</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>



            <div className="embla__controls">
                <div className="embla__buttons">
                    <PrevButton onClick={onPrevButtonClick} disabled={prevBtnDisabled} />
                    <NextButton onClick={onNextButtonClick} disabled={nextBtnDisabled} />
                </div>

                {/* <div className="embla__dots">
                    {scrollSnaps.map((_, index) => (
                        <DotButton
                            key={index}
                            onClick={() => onDotButtonClick(index)}
                            className={'embla__dot'.concat(
                                index === selectedIndex ? ' embla__dot--selected' : ''
                            )}
                        />
                    ))}
                </div> */}
            </div>
        </section>
    )
}

export default EmblaCarousel