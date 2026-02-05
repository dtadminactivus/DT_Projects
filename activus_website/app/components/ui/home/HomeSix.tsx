"use client";
import { useState } from "react";
import Container from "../Container";
import Image from "next/image";
import clock_icon from "../../../../public/images/clock-icon.svg"
import location_icon from "../../../../public/images/location-icon.svg"
import email_icon from "../../../../public/images/email-icon.svg"

const HomeSix = () => {

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: ''
    });

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const response = await fetch('/api/send-email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();
        setIsLoading(false);

        if (result.success) {
            setIsModalOpen(true);  // Open the modal
        } else {
            alert('Failed to send email');
            window.location.reload(); // Reload the page on failure
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        window.location.reload(); // Reload the page when closing the modal
    };


    return (
        <>
            <div className="my-12" id="contact">
                <Container>
                    <div>
                        <h4 className="text-4xl text-[#127285] font-semibold leading-[3rem] text-center mb-4">Get In Touch </h4>
                        <p className="text-base text-[#1F1F1F] font-medium text-center mb-10">Let’s Start Your Next Project Together. Reach out today to see how Activus can turn your vision into reality.</p>
                        <div className="grid grid-cols-2 max-sm:grid-cols-1 px-16 max-sm:px-2">
                            <div className="bg-white p-10 max-sm:p-6">
                                <h4 className="text-3xl max-sm:text-2xl text-[#127285] font-semibold leading-[2.5rem]">Questions? Comments? Concerns?</h4>
                                <p className="text-base text-[#1F1F1F] font-medium mt-6">Contact us to discuss anything you'd like, or simply drop a line to say hi. We love (virtual) coffees and always welcome the opportunity.</p>
                                <div className="flex flex-col gap-y-6 my-10">
                                    <div className="flex justify-start gap-x-4">
                                        <Image src={clock_icon} className="" alt="clock_icon"></Image>
                                        <div>
                                            <h5 className="text-base text-[#1F1F1F] font-semibold">Hours</h5>
                                            <p className="text-sm text-[#1F1F1F] font-normal">Monday to Friday (IST) 10:00 - 18:00 hrs</p>
                                        </div>
                                    </div>
                                    <div className="flex justify-start gap-x-4">
                                        <Image src={location_icon} className="" alt="location_icon"></Image>
                                        <div>
                                            <h5 className="text-base text-[#1F1F1F] font-semibold">Location</h5>
                                            <a href="https://maps.app.goo.gl/5reAqDTdsXDmckUG7" target="blank" className="text-sm text-[#1F1F1F] font-normal">Activus Industrial Design & Build, Office No G03 BL Commerce, 125 7th Cross Rd, Off Bannerghatta Road, Dollar Layout, BTM 2nd Stage, Bilekahalli,Bengaluru, Karnataka 560066, India</a>
                                        </div>
                                    </div>
                                    <div className="flex justify-start gap-x-4">
                                        <Image src={email_icon} className="" alt="email_icon"></Image>
                                        <div>
                                            <h5 className="text-base text-[#1F1F1F] font-semibold">Email</h5>
                                            <a href="mailto:contact@activusdesignbuild.in" className="text-sm text-[#1F1F1F] font-normal hover:text-[#127285] transition-al ease-in-out duration-300">contact@activusdesignbuild.in</a>
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-5 max-sm:grid-cols-3 max-sm:place-items-center gap-x-2 gap-y-5">
                                    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <rect width="36" height="36" rx="4" fill="#127285" />
                                        <path d="M24 8H21C19.6739 8 18.4021 8.52678 17.4645 9.46447C16.5268 10.4021 16 11.6739 16 13V16H13V20H16V28H20V20H23L24 16H20V13C20 12.7348 20.1054 12.4804 20.2929 12.2929C20.4804 12.1054 20.7348 12 21 12H24V8Z" stroke="white" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
                                    </svg>
                                    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <rect width="36" height="36" rx="4" fill="#127285" />
                                        <path d="M29.069 9.01009C29.069 9.01009 27.0448 10.2059 25.9191 10.5449C25.315 9.85023 24.512 9.35787 23.619 9.1344C22.7259 8.91094 21.7857 8.96715 20.9256 9.29543C20.0655 9.62372 19.3269 10.2082 18.8099 10.9699C18.2928 11.7316 18.0222 12.6337 18.0345 13.5543V14.5574C16.2716 14.6031 14.5248 14.2122 12.9496 13.4193C11.3744 12.6265 10.0198 11.4564 9.00627 10.0132C9.00627 10.0132 4.99373 19.0415 14.022 23.054C11.956 24.4563 9.49496 25.1595 7 25.0603C16.0282 30.076 27.0627 25.0603 27.0627 13.5242C27.0618 13.2448 27.0349 12.966 26.9825 12.6916C28.0063 11.6819 29.069 9.01009 29.069 9.01009Z" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                                    </svg>
                                    <a href="https://www.instagram.com/activusidb?igsh=MWhpMGppc3AwMDk0NA==" target="blank">
                                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <rect width="36" height="36" rx="4" fill="#127285" />
                                            <path d="M17.9991 22.4446C20.4537 22.4446 22.4436 20.4547 22.4436 18.0002C22.4436 15.5456 20.4537 13.5557 17.9991 13.5557C15.5445 13.5557 13.5547 15.5456 13.5547 18.0002C13.5547 20.4547 15.5445 22.4446 17.9991 22.4446Z" stroke="white" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" />
                                            <path d="M8 22.4444V13.5556C8 10.4873 10.4873 8 13.5556 8H22.4444C25.5127 8 28 10.4873 28 13.5556V22.4444C28 25.5127 25.5127 28 22.4444 28H13.5556C10.4873 28 8 25.5127 8 22.4444Z" stroke="white" stroke-width="2.5" />
                                            <path d="M24.1113 11.9007L24.123 11.8876" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                                        </svg>
                                    </a>
                                    <a href="https://www.linkedin.com/company/activus-industrial-design-and-build-llp/" target="blank">
                                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <rect width="36" height="36" rx="4" fill="#127285" />
                                            <path d="M9.66681 11.8071C9.22195 11.3829 9 10.858 9 10.2336C9 9.60907 9.22195 9.06054 9.66681 8.63633C10.1117 8.21211 10.6843 8 11.3866 8C12.089 8 12.6386 8.21211 13.0825 8.63633C13.5273 9.06054 13.7493 9.59329 13.7493 10.2336C13.7493 10.8738 13.5273 11.3829 13.0825 11.8071C12.6376 12.2313 12.0727 12.4434 11.3866 12.4434C10.7006 12.4434 10.1117 12.2313 9.66681 11.8071ZM13.3746 14.2399V27.2397H9.37472V14.2399H13.3746Z" fill="#FEFFFC" />
                                            <path d="M26.693 15.5234C27.5645 16.4952 28.0007 17.83 28.0007 19.5288V27.0108H24.2007V20.0566C24.2007 19.2003 23.9845 18.5344 23.5521 18.0598C23.1198 17.5853 22.5385 17.3485 21.8083 17.3485C21.0781 17.3485 20.4968 17.5863 20.0644 18.0598C19.632 18.5344 19.4159 19.2003 19.4159 20.0566V27.0108H15.5938V14.2044H19.4159V15.9032C19.8031 15.337 20.3248 14.89 20.981 14.5605C21.6363 14.232 22.3742 14.0673 23.1937 14.0673C24.6542 14.0673 25.8206 14.5536 26.6921 15.5244L26.693 15.5234Z" fill="#FEFFFC" />
                                        </svg>
                                    </a>
                                    <a href="#0">
                                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <rect width="36" height="36" rx="4" fill="#127285" />
                                            <path d="M28.8117 14.2229C28.6775 12.883 28.3866 11.4033 27.3167 10.6247C26.487 10.0211 25.3976 9.99902 24.3806 10C22.2303 10.002 20.0798 10.0041 17.9294 10.0061C15.8613 10.0081 13.7932 10.0101 11.7251 10.0121C10.8611 10.0121 10.0215 9.9437 9.21911 10.327C8.52942 10.6569 7.99058 11.2836 7.66729 11.9807C7.21664 12.9514 7.12162 14.0499 7.06774 15.1232C6.96781 17.0767 6.97859 19.0363 7.09909 20.9878C7.18629 22.4132 7.40866 23.9875 8.48141 24.8958C9.43268 25.7006 10.7748 25.7398 12.0073 25.7408C15.9221 25.7438 19.8369 25.7468 23.7517 25.7508C24.2533 25.7508 24.7774 25.7418 25.2888 25.6845C26.2959 25.5728 27.255 25.2771 27.9016 24.5116C28.5541 23.74 28.7216 22.6647 28.8215 21.6477C29.0626 19.1811 29.0596 16.6884 28.8117 14.2229ZM15.6654 21.3348V14.4161L21.5014 17.8754L15.6654 21.3348Z" fill="white" />
                                        </svg>
                                    </a>
                                </div>
                            </div>
                            <div className="bg-[#127285] p-10">
                                <form className="flex flex-col gap-y-8" onSubmit={handleSubmit}>
                                    <div className="relative mt-6">
                                        <input
                                            type="text"
                                            name="name"
                                            className="block w-full px-3 py-2 bg-transparent border-[2px] border-gray-300 rounded-md focus:outline-none text-white"
                                            placeholder="Enter your Name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required />
                                        <label
                                            htmlFor="name"
                                            className="absolute top-0 left-3 px-1 text-base bg-[#127285] placeholder:text-[#C9C9C9] text-white translate-y-[-50%]"
                                        >
                                            Name
                                        </label>
                                    </div>
                                    <div className="relative mt-6">
                                        <input
                                            type="email"
                                            name="email"
                                            className="block w-full px-3 py-2 bg-transparent border-[2px] border-gray-300 rounded-md focus:outline-none text-white"
                                            placeholder="Enter your Email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required />
                                        <label
                                            htmlFor="email"
                                            className="absolute top-0 left-3 px-1 text-base bg-[#127285] placeholder:text-[#C9C9C9] text-white translate-y-[-50%]"
                                        >
                                            Email
                                        </label>
                                    </div>
                                    <div className="relative mt-6">
                                        <input
                                            type="number"
                                            name="phone"
                                            className="block w-full px-3 py-2 bg-transparent border-[2px] border-gray-300 rounded-md focus:outline-none text-white"
                                            placeholder="Enter your Phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required />
                                        <label
                                            htmlFor="phone"
                                            className="absolute top-0 left-3 px-1 text-base bg-[#127285] placeholder:text-[#C9C9C9] text-white translate-y-[-50%]"
                                        >
                                            Phone
                                        </label>
                                    </div>
                                    <div className="relative mt-6">
                                        <textarea
                                            name="message"
                                            rows={4}
                                            className="block w-full px-3 py-2 bg-transparent border-[2px] border-gray-300 rounded-md focus:outline-none text-white"
                                            placeholder="Write your message here"
                                            value={formData.message}
                                            onChange={handleChange}
                                            required />
                                        <label
                                            htmlFor="message"
                                            className="absolute top-0 left-3 px-1 text-base bg-[#127285] placeholder:text-[#C9C9C9] text-white translate-y-[-50%]"
                                        >
                                            Message
                                        </label>
                                    </div>
                                    <div className="mt-6">
                                        <button
                                            type="submit"
                                            className="bg-white text-lg text-[#127285] rounded-md font-medium w-full border-2 border-white hover:bg-transparent hover:text-white transition-all ease-in-out duration-300 py-2 px-4"
                                            disabled={isLoading} // Disable the button when loading
                                        >
                                            {isLoading ? (
                                                <div className="flex justify-center items-center">
                                                    <svg className="animate-spin h-5 w-5 mr-3 text-[#127285]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                                    </svg>
                                                    Sending...
                                                </div>
                                            ) : (
                                                'Send'
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </Container>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
                    <div className="bg-white p-8 rounded shadow-lg text-center">
                        <div className="flex justify-between">
                            <h2 className="text-2xl mb-4">Thank You!</h2>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-x-lg" onClick={handleCloseModal} viewBox="0 0 16 16">
                                <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
                            </svg>
                        </div>

                        <p className="">We appreciate you reaching out to us. Your message has been successfully sent, and one of our team members will get back to you shortly.</p>
                        <button
                            onClick={handleCloseModal}
                            className="mt-4 bg-blue-500 text-white p-2 rounded">
                            Close
                        </button>
                    </div>
                </div>
            )}

        </>

    )
}

export default HomeSix