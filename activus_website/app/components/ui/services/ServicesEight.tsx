import React from "react"
import Container from "../Container"
import PartnerOne from "../../../../public/images/partner-one.jpg"
import PartnerTwo from "../../../../public/images/partner-two.png"
import PartnerThree from "../../../../public/images/partner-three.png"
import PartnerFour from "../../../../public/images/partner-four.png"

import Image from "next/image"

const ServicesEight = () => {
  return (
    <div className="my-16 px-6 max-sm:my-6 max-sm:px-2">
      <Container className="mt-3">
        <h1 className="my-2 text-4xl font-bold rounded-lg text-center text-[#127285]">Partners</h1>
        <div className="mt-5 flex flex-col lg:flex-row lg:justify-between gap-3">
          <Image src={PartnerOne} alt="partners-img" className="h-52 w-56 rounded-md" />
          <Image src={PartnerTwo} alt="partners-img" className="h-52 w-56 rounded-md" />
          <Image src={PartnerThree} alt="partners-img" className="h-52 w-56 rounded-md" />
          <Image src={PartnerFour} alt="partners-img" className="h-52 w-56 rounded-md" />
        </div>
      </Container>
    </div>
  )
}

export default ServicesEight