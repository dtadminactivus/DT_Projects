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
import quotation_img2 from "../../../public/images/quotation2-img.png"
import carousel_pro_img1 from "../../../public/images/activus-md.png"
import carousel_pro_img2 from "../../../public/images/activus-joint-md.png"
import carousel_pro_img3 from "../../../public/images/activus-finance.png"

type PropType = {
    slides: number[]
    options?: EmblaOptionsType
}

const EmblaCarousel2: React.FC<PropType> = (props) => {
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
        <section className="embla2">
            <div className="embla__viewport" ref={emblaRef}>
                <div className="embla__container">
                    <div className="embla__slide">
                        <div className="grid grid-cols-3 max-sm:grid-cols-1 gap-x-6">
                            <div className="bg-white rounded-[50px] p-6">
                                <div className="flex justify-center">
                                    <Image src={carousel_pro_img1} className="w-24" alt="carousel_pro_img1"></Image>
                                </div>
                                <div>
                                    <h6 className="text-xl text-center text-black font-semibold my-4">Sathiya Narayanan Kannan</h6>
                                    <span className="text-sm text-[#535353] text-center block my-1">Founder, Chairman & Managing Director</span>
                                    <div className="flex justify-center my-6">
                                        <Image src={quotation_img2} className="w-7" alt="quotation_img2"></Image>
                                    </div>
                                    <p className="text-center text-black text-base font-medium leading-8">Professional Experience: 3 decades of experience in industrial land acquisition, project management, and consulting. His leadership is marked by a relentless pursuit of quality and innovation, setting new standards in the industry.</p>
                                </div>
                            </div>
                            <div className="bg-white rounded-[50px] p-6 max-sm:hidden">
                                <div className="flex justify-center">
                                    <Image src={carousel_pro_img2} className="w-24" alt="carousel_pro_img2"></Image>
                                </div>
                                <div>
                                    <h6 className="text-xl text-center text-black font-semibold my-4">Jalander Reddy</h6>
                                    <span className="text-sm text-[#535353] text-center block my-1">Joint Managing Director</span>
                                    <div className="flex justify-center my-6">
                                        <Image src={quotation_img2} className="w-7" alt="quotation_img2"></Image>
                                    </div>
                                    <p className="text-center text-black text-base font-medium leading-8">Brings a deep expertise in engineering and manufacturing, with a focus on driving operational excellence. His hands-on approach and commitment to precision have been instrumental in shaping Activus into the trusted partner it is today.</p>
                                </div>
                            </div>
                            <div className="bg-white rounded-[50px] p-6 max-sm:hidden">
                                <div className="flex justify-center">
                                    <Image src={carousel_pro_img3} className="w-24" alt="carousel_pro_img3"></Image>
                                </div>
                                <div>
                                    <h6 className="text-xl text-center text-black font-semibold my-4">Madhukar Reddy</h6>
                                    <span className="text-sm text-[#535353] text-center block my-1">Executive Director Finance</span>
                                    <div className="flex justify-center my-6">
                                        <Image src={quotation_img2} className="w-7" alt="quotation_img2"></Image>
                                    </div>
                                    <p className="text-center text-black text-base font-medium leading-8">Oversees the financial strategy and ensures the fiscal health of the company. His strong financial acumen and strategic insight have helped steer Activus through various stages of growth and success.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="embla__slide">
                        <div className="grid grid-cols-3 max-sm:grid-cols-1 gap-x-6">
                            <div className="bg-white rounded-[50px] p-6 max-sm:hidden">
                                <div className="flex justify-center">
                                    <Image src={carousel_pro_img1} className="w-24" alt="carousel_pro_img1"></Image>
                                </div>
                                <div>
                                    <h6 className="text-xl text-center text-black font-semibold my-4">Sathiya Narayanan Kannan</h6>
                                    <span className="text-sm text-[#535353] text-center block my-1">Founder, Chairman & Managing Director</span>
                                    <div className="flex justify-center my-6">
                                        <Image src={quotation_img2} className="w-7" alt="quotation_img2"></Image>
                                    </div>
                                    <p className="text-center text-black text-base font-medium leading-8">Professional Experience: 3 decades of experience in industrial land acquisition, project management, and consulting. His leadership is marked by a relentless pursuit of quality and innovation, setting new standards in the industry.</p>
                                </div>
                            </div>
                            <div className="bg-white rounded-[50px] p-6">
                                <div className="flex justify-center">
                                    <Image src={carousel_pro_img2} className="w-24" alt="carousel_pro_img2"></Image>
                                </div>
                                <div>
                                    <h6 className="text-xl text-center text-black font-semibold my-4">Jalander Reddy</h6>
                                    <span className="text-sm text-[#535353] text-center block my-1">Joint Managing Director</span>
                                    <div className="flex justify-center my-6">
                                        <Image src={quotation_img2} className="w-7" alt="quotation_img2"></Image>
                                    </div>
                                    <p className="text-center text-black text-base font-medium leading-8">Brings a deep expertise in engineering and manufacturing, with a focus on driving operational excellence. His hands-on approach and commitment to precision have been instrumental in shaping Activus into the trusted partner it is today.</p>
                                </div>
                            </div>
                            <div className="bg-white rounded-[50px] p-6 max-sm:hidden">
                                <div className="flex justify-center">
                                    <Image src={carousel_pro_img3} className="w-24" alt="carousel_pro_img3"></Image>
                                </div>
                                <div>
                                    <h6 className="text-xl text-center text-black font-semibold my-4">Madhukar Reddy</h6>
                                    <span className="text-sm text-[#535353] text-center block my-1">Executive Director Finance</span>
                                    <div className="flex justify-center my-6">
                                        <Image src={quotation_img2} className="w-7" alt="quotation_img2"></Image>
                                    </div>
                                    <p className="text-center text-black text-base font-medium leading-8">Oversees the financial strategy and ensures the fiscal health of the company. His strong financial acumen and strategic insight have helped steer Activus through various stages of growth and success.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="embla__slide">
                        <div className="grid grid-cols-3 max-sm:grid-cols-1 gap-x-6">
                            <div className="bg-white rounded-[50px] p-6 max-sm:hidden">
                                <div className="flex justify-center">
                                    <Image src={carousel_pro_img1} className="w-24" alt="carousel_pro_img1"></Image>
                                </div>
                                <div>
                                    <h6 className="text-xl text-center text-black font-semibold my-4">Sathiya Narayanan Kannan</h6>
                                    <span className="text-sm text-[#535353] text-center block my-1">Founder, Chairman & Managing Director</span>
                                    <div className="flex justify-center my-6">
                                        <Image src={quotation_img2} className="w-7" alt="quotation_img2"></Image>
                                    </div>
                                    <p className="text-center text-black text-base font-medium leading-8">Professional Experience: 3 decades of experience in industrial land acquisition, project management, and consulting. His leadership is marked by a relentless pursuit of quality and innovation, setting new standards in the industry.</p>
                                </div>
                            </div>
                            <div className="bg-white rounded-[50px] p-6 max-sm:hidden">
                                <div className="flex justify-center">
                                    <Image src={carousel_pro_img2} className="w-24" alt="carousel_pro_img2"></Image>
                                </div>
                                <div>
                                    <h6 className="text-xl text-center text-black font-semibold my-4">Jalander Reddy</h6>
                                    <span className="text-sm text-[#535353] text-center block my-1">Joint Managing Director</span>
                                    <div className="flex justify-center my-6">
                                        <Image src={quotation_img2} className="w-7" alt="quotation_img2"></Image>
                                    </div>
                                    <p className="text-center text-black text-base font-medium leading-8">Brings a deep expertise in engineering and manufacturing, with a focus on driving operational excellence. His hands-on approach and commitment to precision have been instrumental in shaping Activus into the trusted partner it is today.</p>
                                </div>
                            </div>
                            <div className="bg-white rounded-[50px] p-6">
                                <div className="flex justify-center">
                                    <Image src={carousel_pro_img3} className="w-24" alt="carousel_pro_img3"></Image>
                                </div>
                                <div>
                                    <h6 className="text-xl text-center text-black font-semibold my-4">Madhukar Reddy</h6>
                                    <span className="text-sm text-[#535353] text-center block my-1">Executive Director Finance</span>
                                    <div className="flex justify-center my-6">
                                        <Image src={quotation_img2} className="w-7" alt="quotation_img2"></Image>
                                    </div>
                                    <p className="text-center text-black text-base font-medium leading-8">Oversees the financial strategy and ensures the fiscal health of the company. His strong financial acumen and strategic insight have helped steer Activus through various stages of growth and success.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>



            {/* <div className="embla__controls2">
                <div className="embla__dots2">
                    {scrollSnaps.map((_, index) => (
                        <DotButton
                            key={index}
                            onClick={() => onDotButtonClick(index)}
                            className={'embla__dot2'.concat(
                                index === selectedIndex ? ' embla__dot--selected2' : ''
                            )}
                        />
                    ))}
                </div>
            </div> */}
        </section>
    )
}

export default EmblaCarousel2