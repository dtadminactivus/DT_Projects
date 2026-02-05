@extends('admin.layouts.app')
@section('main-content')

<main class="pb-8">
    <h1 class="text-3xl font-bold text-black pt-6 pb-4">Hello, Admin!</h1>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 mt-3">
        <div
            class="w-full shadow-[rgba(149,157,165,0.2)_0px_8px_24px] rounded-2xl px-5 py-3 h-28 flex flex-col justify-center gap-y-2">
            <div class="flex justify-between items-center w-full">
                <h6 class="text-2xl text-[#3B3D53] font-semibold ">{{$total_candidates ?? 0.00}}</h6>
                <img src="{{ asset('assets/images/card-line-chart.png') }}" class="w-fit h-9" alt="chart-icon">
            </div>
            <span class="text-base text-[#83869a]">Total Application</span>
        </div>
        <div
            class="w-full shadow-[rgba(149,157,165,0.2)_0px_8px_24px] rounded-2xl px-5 py-3 h-28 flex flex-col justify-center gap-y-2">
            <div class="flex justify-between items-center w-full">
                <h6 class="text-2xl text-[#3B3D53] font-semibold ">{{$hired ?? 0.00}}</h6>
                <img src="{{ asset('assets/images/card-line-chart.png') }}" class="w-fit h-9" alt="chart-icon">
            </div>
            <span class="text-base text-[#83869a]">No of Hirings</span>
        </div>
        <div
            class="w-full shadow-[rgba(149,157,165,0.2)_0px_8px_24px] rounded-2xl px-5 py-3 h-28 flex flex-col justify-center gap-y-2">
            <div class="flex justify-between items-center w-full">
                <h6 class="text-2xl text-[#3B3D53] font-semibold ">{{$reviewed ?? 0.00}}</h6>
                <img src="{{ asset('assets/images/card-line-chart.png') }}" class="w-fit h-9" alt="chart-icon">
            </div>
            <span class="text-base text-[#83869a]">Interview Schedules</span>
        </div>
        <div
            class="w-full shadow-[rgba(149,157,165,0.2)_0px_8px_24px] rounded-2xl px-5 py-3 h-28 flex flex-col justify-center gap-y-2">
            <div class="flex justify-between items-center w-full">
                <h6 class="text-2xl text-[#3B3D53] font-semibold ">{{$rejected ?? 0.00}}</h6>
                <img src="{{ asset('assets/images/card-line-chart.png') }}" class="w-fit h-9" alt="chart-icon">
            </div>
            <span class="text-base text-[#83869a]">Rejected</span>
        </div>
    </div>

    <div class="py-4">
        <!-- <img src="{{ asset('assets/images/dashboard-graph-img.png') }}" class="w-fit" alt="dashboard-graph"> -->
        <div class="w-full shadow-[rgba(149,157,165,0.2)_0px_8px_24px] rounded-2xl px-5 py-5">
            <canvas id="lineChart" width="400" height="100" class="line-chart"></canvas>
        </div>
    </div>

    <div class="grid grid-cols-3 max-sm:grid-cols-1 gap-x-4 gap-y-4 mt-3">
        <div class="w-full shadow-[rgba(149,157,165,0.2)_0px_8px_24px] rounded-2xl px-5 py-5">
            <span class="text-sm font-medium text-black block mb-8">Application Response</span>
            <div class="flex flex-col justify-center items-center">
                <canvas id="myChart" style="width:100%;max-width:600px"></canvas>
            </div>
            <div class="flex justify-between mt-6">
                <div class="flex gap-x-2 items-center">
                    <span class="w-3 h-3 rounded-full bg-[#c084fc] block"></span><span
                        class="block text-[#4B5563] text-sm">Profile Viewed</span>
                </div>
                <span class="text-sm text-black font-medium">{{ $read_data }}</span>
            </div>
            <div class="flex justify-between mt-2">
                <div class="flex gap-x-2 items-center">
                    <span class="w-3 h-3 rounded-full bg-[#2563eb] block"></span><span
                        class="block text-[#4B5563] text-sm">Unread Message</span>
                </div>
                <span class="text-sm text-black font-medium">{{ $unread_data }}</span>
            </div>
        </div>
        <div
            class="col-span-2 max-sm:col-span-1 w-full shadow-[rgba(149,157,165,0.2)_0px_8px_24px] rounded-2xl px-5 py-3">
            <div class="flex justify-between">
                <h6 class="text-xl font-bold text-montserrat my-3">Job Category</h6>
                <div>
                </div>
            </div>
            <div class="flex flex-col mt-3">
                <div class="-m-1.5 h-[65vh] overflow-x-auto scrollbar-width">
                    <div class="min-w-full inline-block align-middle">
                        <div class="overflow-hidden">
                            <table class="min-w-full">
                                <thead>
                                    <tr class="bg-[#EDF4FB]">
                                        <th scope="col"
                                            class="px-6 py-3 text-start text-sm font-medium text-[#0C1E5B] text-montserrat rounded-s-md">
                                            Job Title</th>
                                        <th scope="col"
                                            class="px-6 py-3 text-start text-sm font-medium text-[#0C1E5B] text-montserrat">
                                            Category</th>
                                        <th scope="col"
                                            class="px-6 py-3 text-start text-sm font-medium text-[#0C1E5B] text-montserrat">
                                            Openings</th>
                                        <th scope="col"
                                            class="px-6 py-3 text-start text-sm font-medium text-[#0C1E5B] text-montserrat">
                                            Applications</th>
                                        <th scope="col"
                                            class="px-6 py-3 text-center text-sm font-medium text-[#0C1E5B] text-montserrat rounded-e-md">
                                            Status</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-gray-200">
                                    <tr>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-sm text-montserrat font-medium text-[#666666]">
                                            UI UX Designer</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            Full Time</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            12</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            135</td>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-end text-sm text-montserrat font-medium">
                                            <span
                                                class="text-sm font-bold bg-[#6FCF97] py-1.5 px-4 text-white text-montserrat rounded-md">Active</span>
                                        </td>
                                    </tr>

                                    <tr>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-sm text-montserrat font-medium text-[#666666]">
                                            Full Stack Dev</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            Full Time</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            08</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            100</td>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-end text-sm text-montserrat font-medium">
                                            <span
                                                class="text-sm font-bold bg-[#FA976C] py-1.5 px-2.5 text-white text-montserrat rounded-md">Inactive</span>
                                        </td>
                                    </tr>

                                    <tr>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-sm text-montserrat font-medium text-[#666666]">
                                            DevOps</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            Internship</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            12</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            05</td>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-end text-sm text-montserrat font-medium">
                                            <span
                                                class="text-sm font-bold bg-[#6FCF97] py-1.5 px-4 text-white text-montserrat rounded-md">Active</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-sm text-montserrat font-medium text-[#666666]">
                                            Android Dev</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            Full Time</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            04</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            45</td>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-end text-sm text-montserrat font-medium">
                                            <span
                                                class="text-sm font-bold bg-[#6FCF97] py-1.5 px-4 text-white text-montserrat rounded-md">Active</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-sm text-montserrat font-medium text-[#666666]">
                                            Android Dev</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            Full Time</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            04</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            45</td>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-end text-sm text-montserrat font-medium">
                                            <span
                                                class="text-sm font-bold bg-[#FA976C] py-1.5 px-2.5 text-white text-montserrat rounded-md">Inactive</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-sm text-montserrat font-medium text-[#666666]">
                                            Android Dev</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            Full Time</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            04</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            45</td>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-end text-sm text-montserrat font-medium">
                                            <span
                                                class="text-sm font-bold bg-[#FA976C] py-1.5 px-2.5 text-white text-montserrat rounded-md">Inactive</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-sm text-montserrat font-medium text-[#666666]">
                                            Android Dev</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            Full Time</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            04</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            45</td>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-end text-sm text-montserrat font-medium">
                                            <span
                                                class="text-sm font-bold bg-[#6FCF97] py-1.5 px-4 text-white text-montserrat rounded-md">Active</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-sm text-montserrat font-medium text-[#666666]">
                                            Android Dev</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            Full Time</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            04</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            45</td>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-end text-sm text-montserrat font-medium">
                                            <span
                                                class="text-sm font-bold bg-[#6FCF97] py-1.5 px-4 text-white text-montserrat rounded-md">Active</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-sm text-montserrat font-medium text-[#666666]">
                                            Android Dev</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            Full Time</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            04</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            45</td>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-end text-sm text-montserrat font-medium">
                                            <span
                                                class="text-sm font-bold bg-[#FA976C] py-1.5 px-2.5 text-white text-montserrat rounded-md">Inactive</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-sm text-montserrat font-medium text-[#666666]">
                                            Android Dev</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            Full Time</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            04</td>
                                        <td class="px-6 py-4 whitespace-nowrap text-sm text-montserrat text-[#666666]">
                                            45</td>
                                        <td
                                            class="px-6 py-4 whitespace-nowrap text-end text-sm text-montserrat font-medium">
                                            <span
                                                class="text-sm font-bold bg-[#6FCF97] py-1.5 px-4 text-white text-montserrat rounded-md">Active</span>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    </div>

</main>

<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script>
    // Doughnut Chart Data and Config
    var xValuesDoughnut = ["Viewed", "Unread Profile"];
    // Ensure that the Blade data is converted properly to JavaScript variables
    var readData = `{{ $read_data }}`; // Blade syntax without '@'
    var unreadData = `{{ $unread_data }}`; // Blade syntax without '@'

    var yValuesDoughnut = [readData, unreadData];
    var barColorsDoughnut = ["#c084fc", "#2563eb"];
    new Chart("myChart", {
        type: "doughnut",
        data: {
            labels: xValuesDoughnut,
            datasets: [{
                backgroundColor: barColorsDoughnut,
                data: yValuesDoughnut
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            }
        }
    });
</script>

<script>
    // Monthly data for the x-axis (January to December)
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    // Data passed from the controller
    const shortlistedData = @json($shortlisted_data);
    const hiredData = @json($hired_data);
    const rejectedData = @json($rejected_data);

    // Initialize the line chart with monthly data
    new Chart("lineChart", {
        type: "line",
        data: {
            labels: months, // Use months as labels for the x-axis
            datasets: [{
                    label: 'Shortlisted',
                    data: shortlistedData, // Monthly data for shortlisted candidates
                    borderColor: "red",
                    fill: false
                },
                {
                    label: 'Hired',
                    data: hiredData, // Monthly data for hired candidates
                    borderColor: "green",
                    fill: false
                },
                {
                    label: 'Rejected',
                    data: rejectedData, // Monthly data for rejected candidates
                    borderColor: "blue",
                    fill: false
                }
            ]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true // Ensure the y-axis starts from 0
                }
            }
        }
    });
</script>



@endsection