import React from "react"
import Container from "../Container"

const HomeTwo = () => {
    return (
        <div className="py-8">
            <Container>
                <div className="py-2 px-16 max-sm:px-4">
                    <div className="flex justify-start max-sm:justify-center items-center gap-x-4">
                        <hr className="h-1 w-16 bg-[#127285] max-sm:hidden" />
                        <h3 className="text-4xl text-[#127285] font-semibold my-2" id="ourservives">Our Services</h3>
                    </div>
                    <div className="grid grid-cols-3 max-sm:grid-cols-1 gap-x-6 max-sm:gap-y-6 mt-12">
                        <div className="p-6 shadow-[rgba(0,0,0,0.24)_0px_3px_8px]">
                            <h4 className="text-[#127285] text-2xl font-medium mb-6">Laise & Consulting</h4>
                            <p className="text-base font-normal mb-2">1. <b>Industrial Land Acquisition:</b> Consult, manage projects, and liaise throughout the entire Industrial Land Acquisition Cycle.</p>
                            <p className="text-base font-normal mb-2">2. <b>Project Management:</b> Manage the entire project life cycle of land acquisition, from scouting to land development.</p>
                            <p className="text-base font-normal mb-2">3. <b>Land Scouting & Due Diligences:</b> Conduct environmental, social, legal, financial surveys, and due diligence.</p>
                            <p className="text-base font-normal mb-2">4. <b>Application to Allotment:</b> Handle the process from CTC, application, DPR, to allotment.</p>
                            <p className="text-base font-normal mb-2">5. <b>Master Plan to Land Development:</b> Engage in Long Range Capacity Planning (LRP), master planning, project pre-approvals, and land development.</p>
                            <p className="text-base font-normal mb-2">6. <b>Internal Audits:</b> Review your organizational governance against industry-specific requirements and standards.</p>
                            <p className="text-base font-normal mb-2">7. <b>Second-Party Audits:</b>Confirm that your suppliers operate according to your protocols.</p>
                        </div>
                        <div className="p-6 shadow-[rgba(0,0,0,0.24)_0px_3px_8px]">
                            <h4 className="text-[#127285] text-2xl font-medium mb-6">Project Management Office (PMO) & Turnkey Solutions</h4>   
                            <p className="text-base font-normal mb-2">Greenfield Project Management & Turnkey Solutions:</p>
                            <p className="text-base font-normal mb-2">One integrated business process is all that’s needed to manage your business on the go. We bring our unmatched expertise together with strong collaboration with both internal stakeholders throughout the entire project life cycle.</p>
                            <p className="text-base font-normal mb-2"><b>Turnkey Solutions:</b></p>
                            <p className="text-base font-normal mb-2">1. Feasibility & Costing</p>
                            <p className="text-base font-normal mb-2">2. Basic & Detailed Engineering</p>
                            <p className="text-base font-normal mb-2">3. Procurement</p>
                            <p className="text-base font-normal mb-2">4. Construction</p>
                            <p className="text-base font-normal mb-2">5. Testing</p>
                            <p className="text-base font-normal mb-2">6. Validation</p>
                            <p className="text-base font-normal mb-2"><b>Business Applications:</b></p>
                            <p className="text-base font-normal mb-2">1. AutoCAD, Revit, BIM Collaborate Pro</p>
                            <p className="text-base font-normal mb-2">2. Zoho - CRM / Books / People / Legal / Contracts</p>
                        </div>
                        <div className="flex justify-start gap-x-4">
                            <div className="p-6 shadow-[rgba(0,0,0,0.24)_0px_3px_8px]">
                                <h4 className="text-[#127285] text-2xl font-medium mb-6">Technical Consulting Services, Design & Build</h4>
                                <p className="text-base font-normal mb-2"><b>Strategic, Management, and Technical Consulting Solutions:</b></p>
                                <p className="text-base font-normal mb-2">We provide a comprehensive range of consulting solutions, including Pre-Feasibility, Feasibility, Liaison, Due Diligence, assessment, compliance, risk management, reporting, training, communication, and more—partnering with clients to achieve their technical, environmental, health, safety, and sustainability short-term needs and long-term project and expansion goals.</p>
                                <p className="text-base font-normal mb-2"><b>Design & Build:</b></p>
                                <p className="text-base font-normal mb-2">1. We offer a one-stop solution for services, including architectural, engineering, procurement, construction, testing, commissioning, and validation of the entire project.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    )
}

export default HomeTwo