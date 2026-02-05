"use client"
import React, { useState, useRef, useEffect } from "react";
import Container from "../Container"
import { MultiSelect } from "react-multi-select-component";
import cities from '../../../data/cities.json'; // adjust the path as needed
import degrees from '../../../data/cities.json'; // adjust the path as needed
import PhoneInput from "react-phone-number-input";
import 'react-phone-number-input/style.css';
import axios from 'axios';


// Define the type for options and selected position
interface Option {
    label: string;
    value: string;
    job_id: string
}

const options: Option[] = [
    { job_id: "02.04.01.01.01", label: "Process Draftsman", value: "Process Draftsman" },
    { job_id: "02.04.01.02.03", label: "Civil Engineer", value: "Civil Engineer" },
    { job_id: "02.04.01.03.03", label: "Procurement Assistance HVAC", value: "Procurement Assistance HVAC" },
    { job_id: "02.04.01.04.04", label: "Senior Mechanical Engineer", value: "Senior Mechanical Engineer" },
    { job_id: "02.04.01.05.05", label: "Electrical Manager", value: "Electrical Manager" },
];

const jobDetails: Record<string, { title: string; job_id: string; experience: string; description: string; age: string; prof_qual: string }> = {
    "Process Draftsman": {
        title: "Process Draftsman",
        job_id: "02.04.01.01.01",
        prof_qual: "Diploma in Chemical Engineering, 1st Class or above from reputed institute",
        age: "26 – 32",
        experience: "5 – 10 years of relevant industrial experience in Pharma, Biotech,Beverages, FMCG, Chemical / Petrochemical.",
        description: "Preparation and modification of process-related drawings, including equipment layouts, piping layouts, isometric drawings, and as-built drawings; coordination of services drawings; and review of vendor drawings for site execution.",
    },
    "Civil Engineer": {
        title: "Civil Engineer",
        job_id: "02.04.01.02.03",
        prof_qual: "B.E. / B. Tech / (Civil Engineering), 1st Class or above from reputed institute",
        age: "25 – 28",
        experience: "3 – 5 years of relevant industrial experience in Pharma, Biotech,Beverages, FMCG, Chemical / Petrochemical.",
        description: "Review and comment on project documents and drawings, maintain design records, coordinate with procurement and consultants for technical offers, address contractor/vendor queries, highlight deviations, participate in technical meetings, and prepare meeting minutes for senior review and approval.",
    },
    "Procurement Assistance HVAC": {
        title: "Procurement Assistance HVAC",
        job_id: "02.04.01.03.03",
        prof_qual: "B.E. / B. Tech / (Mechanical Engineering), 1st Class or above from reputed institute",
        age: "26 – 30",
        experience: "5 – 8 years of relevant industrial experience in Pharma, Biotech,Beverages, FMCG, Chemical / Petrochemical.",
        description: "Coordinate with HVAC team and consultant for technical specifications, pre-qualification, costing, inquiries, and contractor/vendor offers; manage technical meetings, comparisons, negotiations, and final specifications; prepare meeting minutes, LOIs, work orders, and purchase orders for HVAC and BMS systems.",
    },
    "Senior Mechanical Engineer": {
        title: "Senior Mechanical Engineer",
        job_id: "02.04.01.04.04",
        prof_qual: "B.E. / B. Tech / (Mechanical Engineering), 1st Class or above from reputed institute",
        age: "26 – 32",
        experience: "5 – 10 years of relevant industrial experience in Pharma, Biotech,Beverages, FMCG, Chemical / Petrochemical.",
        description: "Responsible for all Mechanical and Piping activities, including design finalization, reviewing technical documents, drawings, and specifications, and overseeing project execution. Coordinates with A&E Consultants for Senior review and approval, manages contractor/vendor offers, highlights deviations, and participates in technical and procurement meetings. Oversees site requirements, reviews and comments on GFC drawings, GA and fabrication drawings, and compiles as-built drawings, O&M manuals, and commissioning procedures. Prepares SOPs for facility operation and ensures statutory approvals are obtained, while managing DPRs, RA bills, and vendor invoices.",
    },
    "Electrical Manager": {
        title: "Electrical Manager",
        job_id: "02.04.01.05.05",
        prof_qual: "B.E. / B. Tech / (Electrical Engineering), 1st Class or above from reputed institute",
        age: "32 – 37",
        experience: "10 - 15 years of relevant industrial experience in Pharma,Biotech, Beverages, FMCG, Chemical / Petrochemical.",
        description: "Responsible for overseeing all Electrical works, including finalizing designs and drawings with A&E Consultants under AIDB SME's guidance. Manages team awareness on electrical compliance, reviews and discusses team comments on drawings, technical specifications, and offers from contractors/vendors, ensuring alignment with AIDB SME for approvals. Oversees design work, material management, budget, and ensures project activities are compliant with quality standards. Acts as the single point of contact for the Electrical department, managing team performance, recruitment, and project scheduling. Liaises with clients to ensure needs are met, resolves site vendor conflicts, and reviews SOPs, certification, and validation for the new facility. Handles audits and ensures completion of audit points, providing leadership in resource management and technical guidance throughout the project lifecycle.",
    },
};

const CareersTwo: React.FC = () => {

    const [formData, setFormData] = useState({
        job_id: "",
        name: "",
        email: "",
        phone: "",
        gender: "",
        qualification: "",
        exp: "",
        position: [] as Option[], // Explicitly typing position as an array of Option
        location: "",
        native_location: "",
        current_location: "",
        relocate: "",
        resume: null as File | null,
    });

    const [availableLocations, setAvailableLocations] = useState<string[]>(cities.cities); // Initial state with all cities
    const [availableOptions, setAvailableOptions] = useState<Option[]>(options); // Track available options for MultiSelect
    const [fileName, setFileName] = useState<string | null>(null); // State to hold the file name
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [showModal, setShowModal] = useState(false); // State to control form submission modal visibility
    const [isModalOpen, setIsModalOpen] = useState(false); // State to control job details modal
    const [selectedJob, setSelectedJob] = useState<any>(null); // State to store the selected job details
    const [isAppModalOpen, setisAppModalOpen] = useState(false); // State to control application modal visibility
    const [modalAnimation, setModalAnimation] = useState(false); // Animation state
    const [email, setEmail] = useState('');
    const [jobId, setJobId] = useState('');
    const [statusMessage, setStatusMessage] = useState('');
    const [error, setError] = useState('');
    const [isDegrees, setDegrees] = useState<string[]>(degrees.degrees); // Initial state with all degrees
    const [refId, setRefId] = useState<string | null>(null);  // State to store ref_id


    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type, checked, files } = e.target as HTMLInputElement;

        // Handle file upload
        if (type === "file" && files) {
            const uploadedFile = files[0];

            // Clean up file name if needed (e.g., trimming whitespace)
            const cleanFileName = uploadedFile.name.trim(); // This removes any leading/trailing spaces

            // Set the file and cleaned file name to state
            setFormData({ ...formData, [name]: uploadedFile });
            setFileName(cleanFileName);
        } else if (type === "checkbox" || type === "radio") {
            setFormData({ ...formData, [name]: checked ? value : "" });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const triggerFileInput = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleMultiSelectChange = (selectedOptions: Option[]) => {
        setFormData({
            ...formData,
            position: selectedOptions,
            job_id: selectedOptions.length > 0 ? selectedOptions[0].job_id : "" // Set the job_id of the first selected position
        });

        // Ensuring selectedPosition is typed as a string
        const selectedPosition = selectedOptions.length
            ? selectedOptions[selectedOptions.length - 1].value
            : null;

        if (selectedPosition && jobDetails[selectedPosition]) {
            setSelectedJob(jobDetails[selectedPosition]);
            setIsModalOpen(true);
        }

        // Restrict location to Chennai if "Procurement Assistance HVAC" is selected
        if (selectedOptions.some(option => option.label === "Procurement Assistance HVAC")) {
            setAvailableLocations(["Chennai"]); // Restrict location to Chennai
        } else {
            setAvailableLocations(cities.cities); // Reset to all available cities
        }

    };

    const handlePhoneChange = (value: string | undefined) => {
        setFormData({ ...formData, phone: value || "" }); // Update phone in formData
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const formDataObj = new FormData();
        formDataObj.append("job_id", formData.job_id); // Add job_id to formData
        formDataObj.append("name", formData.name);
        formDataObj.append("email", formData.email);
        formDataObj.append("phone", formData.phone);
        formDataObj.append("gender", formData.gender);
        formDataObj.append("qualification", formData.qualification);
        formDataObj.append("exp", formData.exp);
        formDataObj.append("location", formData.location);
        formDataObj.append("native_location", formData.native_location);
        formDataObj.append("current_location", formData.current_location);
        formDataObj.append("relocate", formData.relocate);

        // Append position options as a comma-separated string or as needed
        formDataObj.append(
            "position",
            formData.position.map((pos: Option) => pos.value).join(", ")
        );

        // Check if the resume is not null before appending it to formDataObj
        if (formData.resume) {
            formDataObj.append("resume", formData.resume);
        }

        try {
            const response = await fetch("/api/submitApplication", {
                method: "POST",
                body: formDataObj,
            });

            if (response.ok) {
                const responseData = await response.json();
                const { ref_id } = responseData;

                setRefId(ref_id); // Set ref_id in state for modal display
                setShowModal(true); // Show modal when form is successfully submitted
            } else {
                alert("Failed to submit form.");
            }
        } catch (error) {
            console.error("Error submitting form", error);
        }
    };

    const handleStatusSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        console.log({ ref_id: refId, email });

        try {
            const response = await axios.post('/api/check-status', { ref_id: refId, email });
            setStatusMessage(response.data.statusMessage);
            setError('');
        } catch (err: unknown) {
            if (axios.isAxiosError(err)) {
                if (err.response && err.response.status === 404) {
                    setError('No application found with the provided reference ID and email.');
                } else {
                    setError('An error occurred. Please try again later.');
                }
            } else if (err instanceof Error) {
                setError(`An error occurred: ${err.message}`);
            } else {
                setError('An unknown error occurred.');
            }
            setStatusMessage('');
        }
    };

    // Determine the class for status message based on the status content
    const getStatusClass = () => {
        if (statusMessage.includes('pending')) {
            return 'text-orange-500'; // Orange for 'pending'
        } else if (statusMessage.includes('shortlisted')) {
            return 'text-yellow-500'; // Yellow for 'shortlisted'
        } else if (statusMessage.includes('interviewed')) {
            return 'text-green-500'; // Green for 'interviewed'
        }
        return 'text-gray-500'; // Default color if none matches
    };


    // Function to close the job details modal
    const handleJobModalClose = () => {
        setModalAnimation(false); // Start animation for closing
        setTimeout(() => {
            setIsModalOpen(false); // Close the modal after animation ends
        }, 300); // Match the animation duration
    };

    // Function to open application status modal
    const handleStatusClick = (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent default link behavior
        setisAppModalOpen(true); // Open the application status modal
    };

    // Function to close the application status modal
    const handleCloseAppModal = () => {
        setModalAnimation(false); // Start animation for closing
        setTimeout(() => {
            setisAppModalOpen(false); // Close the modal after animation ends
        }, 300); // Match the animation duration
    };

    // Function to close the form submission modal and reset form
    const handleCloseModal = () => {
        setShowModal(false); // Close the modal
        window.location.reload(); // Reload the page to reset form fields
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' }); // Scroll to top
    };

    // Function to trigger modal animation when job details modal is opened
    useEffect(() => {
        if (isModalOpen) {
            setTimeout(() => {
                setModalAnimation(true); // Start animation slightly after modal is visible
            }, 50); // Delay slightly to trigger animation
        } else {
            setModalAnimation(false); // Reset animation state when modal is closed
        }
    }, [isModalOpen]);

    // Function to trigger modal animation when application status modal is opened
    useEffect(() => {
        if (isAppModalOpen) {
            setTimeout(() => {
                setModalAnimation(true); // Start animation slightly after modal is visible
            }, 50); // Delay slightly to trigger animation
        } else {
            setModalAnimation(false); // Reset animation state when modal is closed
        }
    }, [isAppModalOpen]);

    const handleCopyRefId = () => {
        if (refId) {
            navigator.clipboard.writeText(refId); // Copy refId to clipboard
            alert("Reference ID copied!");
        }
    };

    return (
        <div className="my-12">
            <Container>
                <div className="grid grid-cols-3 max-sm:grid-cols-1 gap-x-12 gap-y-6">
                    <div className="bg-[#F8F8F8] max-w-7xl p-4 h-fit">
                        <h4 className="text-2xl text-[#127285] font-semibold">Available Jobs</h4>
                        <ul className="list-disc px-4 mt-4 leading-8">
                            <li>Process Draftsman</li>
                            <li>Civil Engineer</li>
                            <li>Procurement Assistance HVAC</li>
                            <li>Senior Mechanical Engineer</li>
                            <li>Electrical Manager</li>
                        </ul>
                    </div>
                    <div className="bg-[#F8F8F8] max-w-7xl flex flex-col gap-y-6 p-4 col-span-2 max-sm:col-span-1">
                        <div>
                            <h4 className="text-2xl text-[#127285] font-semibold">Job Application</h4>
                            <span className="text-base italic text-black block mt-4">*Fill out the form below to apply and take the next step in your career with us.</span>
                            <span className="text-base italic text-black block mt-4">If you're a client, please <a href="https://careers.activusdesignbuild.in/admin/register" target="_blank" className="cursor-pointer text-blue-500 hover:underline">register</a> here</span>
                            <span className="text-base italic font-semibold text-black block mt-4">If you've already applied, check your <span onClick={handleStatusClick} className="cursor-pointer text-blue-500 hover:underline">status</span> here</span>
                        </div>
                        <div className="flex justify-center">
                            <form onSubmit={handleSubmit} className="flex flex-col gap-y-4 max-w-sm w-full">
                                {/* Name Input */}
                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="name">Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                {/* Email Input */}
                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="email">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>

                                {/* Mobile Number Input */}

                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="phone">Mobile Number</label>
                                    <PhoneInput
                                        name="phone"
                                        defaultCountry="IN"
                                        value={formData.phone}
                                        onChange={handlePhoneChange}
                                        className="h-10 w-full p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent"
                                        required
                                    />
                                </div>

                                {/* Gender Input */}
                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="gender">Gender</label>
                                    <div className="flex gap-x-4 items-center">
                                        <div className="flex gap-x-1 items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="Male"
                                                className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent cursor-pointer"
                                                onChange={handleInputChange}
                                                required
                                            />
                                            <span>Male</span>
                                        </div>
                                        <div className="flex gap-x-1 items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="Female"
                                                className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent cursor-pointer"
                                                onChange={handleInputChange}
                                                required
                                            />
                                            <span>Female</span>
                                        </div>
                                        <div className="flex gap-x-1 items-center">
                                            <input
                                                type="radio"
                                                name="gender"
                                                value="Others"
                                                className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent cursor-pointer"
                                                onChange={handleInputChange}
                                                required
                                            />
                                            <span>Others</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Qualification Input */}
                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="qualification">Higher Educational Qualification</label>

                                    <select
                                        name="qualification"
                                        className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent"
                                        value={formData.qualification}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select your Degree</option>
                                        {isDegrees.map((degrees, index) => (
                                            <option key={index} value={degrees}>
                                                {degrees}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Experience Input */}
                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="exp">Experience</label>
                                    <select name="exp"
                                        value={formData.exp}
                                        onChange={handleInputChange}
                                        className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent"
                                        required>
                                        <option value="">Select your experience</option>
                                        <option value="1-3">1 - 3</option>
                                        <option value="3-5">3 - 5</option>
                                        <option value="5-8">5 - 8</option>
                                        <option value="5-10">5 - 10</option>
                                        <option value="10-15">10 - 15</option>
                                    </select>
                                </div>

                                {/* Position (MultiSelect) */}
                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="position">Applied Position</label>
                                    <MultiSelect
                                        options={availableOptions}
                                        value={formData.position}
                                        onChange={handleMultiSelectChange}
                                        labelledBy="Select"
                                    />
                                </div>

                                {/* Job Location Input */}
                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="location">Job Location</label>
                                    <select
                                        name="location"
                                        className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent"
                                        value={formData.location}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select a city</option>
                                        {availableLocations.map((city, index) => (
                                            <option key={index} value={city}>
                                                {city}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* <span className="font-medium">Job ID: <span className="text-green-500">{formData.job_id}</span></span> */}


                                {/* Current Location Input */}
                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="current_location">Current Location</label>
                                    <input
                                        type="text"
                                        name="current_location"
                                        className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent"
                                        value={formData.current_location}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>


                                {/* Native Location Input */}
                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="native_location">Native Location</label>
                                    <input
                                        type="text"
                                        name="native_location"
                                        className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent"
                                        value={formData.native_location}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>



                                {/* Willing to Relocate */}
                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="relocate">Are you willing to relocate to <span className="font-semibold">{formData.location}</span>?</label>
                                    <div className="flex gap-x-4 items-center">
                                        <div className="flex gap-x-1 items-center">
                                            <input
                                                type="radio"
                                                name="relocate"
                                                value="0"
                                                className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent cursor-pointer"
                                                onChange={handleInputChange}
                                                required
                                            />
                                            <span>Yes</span>
                                        </div>
                                        <div className="flex gap-x-1 items-center">
                                            <input
                                                type="radio"
                                                name="relocate"
                                                value="1"
                                                className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent cursor-pointer"
                                                onChange={handleInputChange}
                                                required
                                            />
                                            <span>No</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Resume Upload */}
                                <div className="flex flex-col gap-y-2">
                                    <label htmlFor="resume">Upload Resume (Supports PDF Only)</label>
                                    <div className="border-dotted border-[1.5px] border-black rounded-md px-2 py-10 flex flex-col items-center justify-center gap-y-4 hover:bg-blue-100 hover:border-blue-500 transition-all ease-in-out duration-200 cursor-pointer" onClick={triggerFileInput}>
                                        <div className="flex justify-center">
                                            <svg width="38" height="33" viewBox="0 0 38 33" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M10.668 32.172C8.39144 31.9997 6.22829 31.1227 4.48745 29.6662C2.74661 28.2097 1.51709 26.2482 0.97445 24.0619C0.431812 21.8755 0.603803 19.576 1.46586 17.4917C2.32793 15.4074 3.83598 13.6449 5.77469 12.4559C6.18721 9.28503 7.75769 6.37102 10.1922 4.25918C12.6268 2.14734 15.7585 0.982422 19.0014 0.982422C22.2442 0.982422 25.376 2.14734 27.8105 4.25918C30.245 6.37102 31.8155 9.28503 32.228 12.4559C34.1667 13.6449 35.6748 15.4074 36.5368 17.4917C37.3989 19.576 37.5709 21.8755 37.0283 24.0619C36.4856 26.2482 35.2561 28.2097 33.5153 29.6662C31.7744 31.1227 29.6113 31.9997 27.3347 32.172V32.2032H10.668V32.172ZM20.668 19.0591H25.668L19.0014 10.8441L12.3347 19.0591H17.3347V25.6312H20.668V19.0591Z" fill="#B3BCCD" />
                                            </svg>
                                        </div>
                                        <span className="text-center block">Upload your Resume here</span>
                                        <input
                                            ref={fileInputRef}
                                            id="file-upload"
                                            type="file"
                                            name="resume"
                                            onChange={handleInputChange}
                                            className="hidden" // Hide the input element
                                            accept=".pdf"
                                            required
                                        />
                                    </div>

                                    {/* Conditionally display the file name */}
                                    {fileName && (
                                        <div className="mt-2 text-center text-sm text-gray-700">
                                            Uploaded File: {fileName}
                                        </div>
                                    )}
                                </div>

                                {/* Declaration */}
                                <div className="flex gap-x-1 items-center w-full">
                                    <input
                                        type="checkbox"
                                        name="declaration"
                                        onChange={handleInputChange}
                                        className="cursor-pointer"
                                        required
                                    />
                                    <span className="w-full block text-sm">I declare that the information submitted is truthful</span>
                                </div>

                                {/* Submit Button */}
                                <button type="submit" className="p-2 bg-[#127285] border-solid border border-[#127285] text-white hover:bg-transparent hover:text-[#127285] transition-all ease-in-out duration-200 rounded-md">
                                    Submit
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </Container>

            {isModalOpen && selectedJob && (
                <div className={`fixed inset-0 bg-black flex justify-center items-center z-10 transition-all duration-300 transform ${modalAnimation ? 'bg-opacity-50' : 'bg-opacity-0'
                    }`}>
                    <div className={`bg-white p-6 rounded-lg shadow-lg max-w-xl w-full transition-all duration-300 transform ${modalAnimation ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                        }`}>
                        <h2 className="text-xl font-bold mb-4">{selectedJob.title}</h2>
                        <p className="mb-2"><strong>AIDB Resource Code:</strong> {selectedJob.job_id}</p>
                        <p className="mb-2"><strong>Professional qualification:</strong> {selectedJob.prof_qual}</p>
                        <p className="mb-2"><strong>Age:</strong> {selectedJob.age}</p>
                        <p className="mb-2"><strong>Experience:</strong> {selectedJob.experience}</p>
                        <p className="mb-4"><strong>Description:</strong> {selectedJob.description}</p>
                        <button onClick={handleJobModalClose} className="bg-red-500 text-white px-4 py-2 rounded">
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Thank You Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md mx-auto shadow-lg">
                        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Thank You!</h2>
                        <p className="text-gray-600 mb-6">
                            Your application has been successfully submitted.<br />
                            Please copy your Reference ID below to check the status of your profile: <span className="font-semibold">{refId}</span>
                        </p>
                        <div className="flex justify-center mb-4">
                            <button
                                onClick={handleCopyRefId}
                                className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 text-center"
                            >
                                Copy Reference ID
                            </button>
                        </div>
                        <div className="flex justify-center">
                            <button
                                onClick={handleCloseModal}
                                className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 text-center"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Application Status Modal Popup */}
            {isAppModalOpen && (
                <div className={`fixed inset-0 bg-black flex justify-center items-center z-50 transition-all duration-300 transform ${modalAnimation ? 'bg-opacity-50' : 'bg-opacity-0'
                    }`}>
                    <div
                        className={`bg-white p-6 rounded-lg shadow-lg w-full max-w-lg mx-auto transition-all duration-300 transform ${modalAnimation ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                            }`}
                    >
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-semibold">Application Status</h2>
                            <button
                                onClick={handleCloseAppModal}
                                className="flex justify-center items-center"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-x-lg hover:fill-red-500 transition-all ease-in-out duration-200" viewBox="0 0 16 16">
                                    <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
                                </svg>
                            </button>
                        </div>
                        <form className="flex flex-col gap-y-4" onSubmit={handleStatusSubmit}>
                            <div className="flex flex-col gap-y-2">
                                <label htmlFor="email">Enter your Email</label>
                                <input
                                    type="email"
                                    className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="flex flex-col gap-y-2">
                                <label htmlFor="refId">Enter your Reference ID</label>
                                <input
                                    type="text"
                                    className="p-2 border-[#D9D9D9] border-solid border-[1.5px] rounded-md bg-transparent"
                                    onChange={(e) => setRefId(e.target.value)}
                                    required
                                />
                            </div>

                            <button className="p-2 bg-[#127285] border-solid border border-[#127285] text-white hover:bg-transparent hover:text-[#127285] transition-all ease-in-out duration-200 rounded-md mt-3">
                                Check Status
                            </button>
                        </form>

                        {/* Display status message */}
                        {statusMessage && (
                            <div className={`mt-4 ${getStatusClass()}`}>
                                {statusMessage}
                            </div>
                        )}

                        {/* Display error message */}
                        {error && (
                            <div className="mt-4 text-red-500">
                                {error}
                            </div>
                        )}
                    </div>
                </div>
            )}

        </div>
    )
}

export default CareersTwo