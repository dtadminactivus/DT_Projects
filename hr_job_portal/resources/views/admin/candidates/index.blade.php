@extends('admin.layouts.app')
@section('main-content')
<style>
    .dataTables_filter {
        display: none;
    }
</style>
<div class="max-h-full h-full px-4 pb-6 max-sm:px-0">
    <h1 class="text-3xl text-black font-bold leading-10">Applications</h1>
    <div class="p-4 bg-white shadow-[rgba(99,99,99,0.2)_0px_2px_8px_0px] rounded-2xl mt-6">
        <div class="flex justify-between items-center">
            <button
                class="clear-filters px-3 py-2 bg-[#127285] text-white font-medium text-sm rounded-lg border-[#127285] border hover:bg-transparent hover:text-[#127285] transition-all ease-in-out duration-200">CLEAR
                FILTERS</button>
            <!-- <select name="" id="" class="border-[1.5px] border-[#D9D9D9] text-[#808080] rounded-lg pl-2 pr-6 py-2">
                <option value="">From Beginning</option>
                <option value="">Beginning</option>
                <option value="">From Beginning</option>
            </select> -->
        </div>
        <div class="flex max-sm:flex-col gap-y-2 gap-x-5 mt-6">
            <div class="flex-1">
                <label for="search" class="mb-2 block text-[#808080]">Search</label>
                <input type="text" id="search" class="w-full border-[1.5px] border-[#D9D9D9] rounded-lg px-2 py-1.5">
            </div>
            <div class="flex-1">
                <label for="status" class="mb-2 block text-[#808080]">Status</label>
                <select name="" id="status"
                    class="border-[1.5px] border-[#D9D9D9] text-[#808080] rounded-lg pl-2 pr-6 py-2 w-full">
                    <option value="">All</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interviewed">Interviewed</option>
                    <option value="hired">Hired</option>
                    <option value="rejected">Rejected</option>
                    <option value="pending">Pending</option>
                    <option value="bench">Bench</option>
                </select>
            </div>
            <div class="flex-1">
                <label for="datetime" class="mb-2 block text-[#808080]">From</label>
                <input type="date" id="fromdte"
                    class="w-full border-[1.5px] text-[#808080] border-[#D9D9D9] rounded-lg px-2 py-1.5">
            </div>
            <div class="flex-1">
                <label for="datetime" class="mb-2 block text-[#808080]">To</label>
                <input type="date" id="todte"
                    class="w-full border-[1.5px] text-[#808080] border-[#D9D9D9] rounded-lg px-2 py-1.5">
            </div>
        </div>
    </div>

    <div class="p-4 bg-white shadow-[rgba(99,99,99,0.2)_0px_2px_8px_0px] rounded-2xl mt-6">
        <h3 class="text-xl font-medium">Application List</h3>
        <!-- <select name="entries" id="" class="border border-[#127285] text-[#127285] p-0.5 rounded-md mt-4">
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
        </select>
        <span class="text-[#127285]">Entries per page</span> -->
        <div class="mt-3">
            <div class="flex flex-col">
                <div class="-m-1.5 overflow-x-auto">
                    <div class="p-1.5 min-w-full inline-block align-middle">
                        <div class="overflow-hidden">
                            <table id="applications-table" class="min-w-full mt-6">
                                <thead>
                                    <tr class="bg-[#EDF4FB]">
                                        <th
                                            class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase rounded-s-md">
                                            No</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Job
                                            ID</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Applied On</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Name</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Email</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Position</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Contact</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Gender</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Qualification</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Experience</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Job Location</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Native Location</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Current Location</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Relocation</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Status</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Shortlist</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Interview Call</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Bench</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            View Details
                                        </th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Download Resume
                                        </th>
                                        <th class="px-6 py-3 text-end text-xs font-medium text-gray-500 uppercase rounded-e-md">
                                            Actions</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-[#D2D2D2]">
                                    <!-- DataTables will populate this -->
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
<!-- Modal for Viewing Details -->
<div id="detailsModal" class="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center hidden">
    <div class="bg-white rounded-lg shadow-lg max-w-lg w-full p-6 relative">
        <h2 class="text-2xl font-semibold mb-4">Application Details</h2>
        <div id="modal-content">
            <!-- Row details will be populated here -->
        </div>
        <button id="closeModal" class="absolute top-2 right-2 text-gray-500">Close</button>
    </div>
</div>




<script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
<script src="https://cdn.datatables.net/1.11.5/js/jquery.dataTables.min.js"></script>

<link rel="stylesheet" href="https://cdn.datatables.net/buttons/2.3.5/css/buttons.dataTables.min.css">
<script src="https://cdn.datatables.net/buttons/2.3.5/js/dataTables.buttons.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.1.3/jszip.min.js"></script>
<script src="https://cdn.datatables.net/buttons/2.3.5/js/buttons.html5.min.js"></script>
<script src="https://cdn.datatables.net/buttons/2.3.5/js/buttons.print.min.js"></script>


<script>
    $(document).ready(function() {
        // Initialize DataTable
        var table = $('#applications-table').DataTable({
            processing: true,
            serverSide: true,
            pageLength: 10, // Default entries per page
            ajax: {
                url: `{{ route('candidates.data') }}`,
                data: function(d) {
                    d.search = $('#search').val(); // Search filter
                    d.status = $('#status').val(); // Status filter
                    d.fromDate = $('#fromdte').val(); // From Date filter
                    d.toDate = $('#todte').val(); // To Date filter
                }
            },
            columns: [{
                    data: 'id',
                    name: 'id'
                },
                {
                    data: 'job_id',
                    name: 'job_id'
                },
                {
                    data: 'applied_on',
                    name: 'applied_on'
                },
                {
                    data: 'name',
                    name: 'name'
                },
                {
                    data: 'email',
                    name: 'email'
                },
                {
                    data: 'position',
                    name: 'position'
                },
                {
                    data: 'contact',
                    name: 'contact'
                },
                {
                    data: 'gender',
                    name: 'gender'
                },
                {
                    data: 'qualification',
                    name: 'qualification'
                },
                {
                    data: 'exp',
                    name: 'exp'
                },
                {
                    data: 'location',
                    name: 'location'
                },
                {
                    data: 'native_location',
                    name: 'native_location'
                },
                {
                    data: 'current_location',
                    name: 'current_location'
                },
                {
                    data: 'opt_relocation',
                    name: 'opt_relocation',
                    render: function(data, type, row) {
                        // Apply special classes when status is "hired"
                        if (data == 0) {
                            return `<span>Yes</span>`;
                        } else {
                            return `<span>No</span>`;
                        }
                    }
                },
                {
                    data: 'status',
                    name: 'status',
                    render: function(data, type, row) {
                        // Apply special classes when status is "hired"
                        if (data === 'hired') {
                            return `<span class="bg-[#dbefdc] text-[#4CAF50] py-1 px-2.5 text-sm rounded-lg">${data}</span>`;
                        }
                        if (data === 'shortlisted') {
                            return `<span class="bg-[#ffeacc] text-[#FF9800] py-1 px-2.5 text-sm rounded-lg">${data}</span>`;
                        }
                        if (data === 'interviewed') {
                            return `<span class="bg-[#d3eafd] text-[#2196F3] py-1 px-2.5 text-sm rounded-lg">${data}</span>`;
                        }
                        if (data === 'rejected') {
                            return `<span class="bg-[#ffcccc] text-[#FF0000] py-1 px-2.5 text-sm rounded-lg">${data}</span>`;
                        }
                        if (data === 'bench') {
                            return `<span class="bg-[#5f4291] text-[#b489ff] py-1 px-2.5 text-sm rounded-lg">${data}</span>`;
                        } else {
                            return `<span>${data}</span>`;
                        }
                    }
                },
                {
                    data: 'shortlist',
                    name: 'shortlist',
                    render: function(data, type, row) {
                        if (row.status === 'shortlisted' || row.status === 'interviewed' || row.status === 'hired' || row.status === 'bench') {
                            return `<input class="form-check-input" type="checkbox" id="shortlistbox" checked style="pointer-events:none;">`;
                        } else if (row.status === 'rejected') {
                            return `<input class="form-check-input" type="checkbox" id="shortlistbox" style="pointer-events:none;" disabled>`;
                        } else {
                            return `<input class="form-check-input" type="checkbox" id="shortlistbox">`;
                        }
                    }
                },
                {
                    data: 'interview_call',
                    name: 'interview_call',
                    render: function(data, type, row) {
                        if (row.status === 'interviewed' || row.status === 'hired' || row.status === 'bench') {
                            return `<input class="form-check-input" type="checkbox" id="shortlistbox" checked style="pointer-events:none;">`;
                        } else if (row.status === 'pending') {
                            return `<input class="form-check-input" type="checkbox" id="shortlistbox" style="pointer-events:none;">`;
                        } else if (row.status === 'rejected') {
                            return `<input class="form-check-input" type="checkbox" id="shortlistbox" style="pointer-events:none;" disabled>`;
                        } else {
                            return `<input class="form-check-input" type="checkbox" id="shortlistbox">`;
                        }
                    }
                },
                {
                    data: 'bench',
                    name: 'bench',
                    render: function(data, type, row) {
                        if (row.status === 'bench' || row.status === 'hired') {
                            // "bench" is checked and disables the checkbox
                            return `<input class="form-check-input" type="checkbox" id="shortlistbox" checked style="pointer-events:none;">`;
                        } else if ((row.status === 'interviewed' || row.status === 'hired') && (row.status === 'shortlisted' || row.status === 'interviewed' || row.status === 'hired')) {
                            // Enable checkbox only if both shortlist and interview_call are checked
                            return `<input class="form-check-input" type="checkbox" id="shortlistbox">`;
                        } else {
                            // Disabled checkbox for other statuses
                            return `<input class="form-check-input" type="checkbox" id="shortlistbox" style="pointer-events:none;" disabled>`;
                        }
                    }
                },
                {
                    data: 'file_name',
                    name: 'file_name',
                    render: function(data, type, row) {
                        console.log(row); // Check what the row object contains

                        // If file_name exists in the row, use it. Otherwise, show an error message
                        if (row.file_name) {
                            return `
       <button class="view-details" data-id="${row.id}" data-file_name="${row.file_name}">
           <svg width="20" height="16" viewBox="0 0 20 16" fill="none" xmlns="http://www.w3.org/2000/svg">
               <path d="M19.0952 7.63317C17.2436 3.334 13.7602 0.666504 10.0019 0.666504C6.24356 0.666504 2.76023 3.334 0.908559 7.63317C0.858084 7.74882 0.832031 7.87365 0.832031 7.99984C0.832031 8.12602 0.858084 8.25085 0.908559 8.3665C2.76023 12.6657 6.24356 15.3332 10.0019 15.3332C13.7602 15.3332 17.2436 12.6657 19.0952 8.3665C19.1457 8.25085 19.1718 8.12602 19.1718 7.99984C19.1718 7.87365 19.1457 7.74882 19.0952 7.63317ZM10.0019 13.4998C7.09606 13.4998 4.34606 11.4007 2.76023 7.99984C4.34606 4.599 7.09606 2.49984 10.0019 2.49984C12.9077 2.49984 15.6577 4.599 17.2436 7.99984C15.6577 11.4007 12.9077 13.4998 10.0019 13.4998ZM10.0019 4.33317C9.27669 4.33317 8.56778 4.54822 7.9648 4.95112C7.36182 5.35401 6.89185 5.92667 6.61433 6.59666C6.33681 7.26666 6.2642 8.00391 6.40568 8.71517C6.54716 9.42643 6.89637 10.0798 7.40917 10.5926C7.92196 11.1054 8.5753 11.4546 9.28656 11.5961C9.99782 11.7375 10.7351 11.6649 11.4051 11.3874C12.0751 11.1099 12.6477 10.6399 13.0506 10.0369C13.4535 9.43395 13.6686 8.72504 13.6686 7.99984C13.6686 7.02738 13.2822 6.09475 12.5946 5.40711C11.907 4.71948 10.9744 4.33317 10.0019 4.33317ZM10.0019 9.83317C9.63929 9.83317 9.28484 9.72565 8.98335 9.5242C8.68186 9.32275 8.44687 9.03642 8.30811 8.70142C8.16935 8.36643 8.13305 7.9978 8.20378 7.64217C8.27452 7.28654 8.44913 6.95987 8.70553 6.70348C8.96193 6.44708 9.28859 6.27247 9.64423 6.20173C9.99986 6.13099 10.3685 6.1673 10.7035 6.30606C11.0385 6.44482 11.3248 6.6798 11.5263 6.98129C11.7277 7.28278 11.8352 7.63724 11.8352 7.99984C11.8352 8.48607 11.6421 8.95238 11.2983 9.2962C10.9544 9.64002 10.4881 9.83317 10.0019 9.83317Z" fill="black" />
           </svg>
       </button>`;
                        } else {
                            return '<span class="text-danger">File name missing</span>';
                        }
                    },
                    orderable: false,
                    searchable: false
                },
                {
                    data: 'file_name',
                    name: 'file_name',
                    render: function(data, type, row) {
                        // Make sure to concatenate the URL properly and add the download attribute
                        return `<a href="{{ asset(path: 'assets/files/') }}/${row.file_name}" download>
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18.2487 11.8335C18.0056 11.8335 17.7724 11.9301 17.6005 12.102C17.4286 12.2739 17.332 12.507 17.332 12.7502V16.4168C17.332 16.6599 17.2355 16.8931 17.0635 17.065C16.8916 17.2369 16.6585 17.3335 16.4154 17.3335H3.58203C3.33892 17.3335 3.10576 17.2369 2.93385 17.065C2.76194 16.8931 2.66536 16.6599 2.66536 16.4168V12.7502C2.66536 12.507 2.56879 12.2739 2.39688 12.102C2.22497 11.9301 1.99181 11.8335 1.7487 11.8335C1.50558 11.8335 1.27242 11.9301 1.10052 12.102C0.928608 12.2739 0.832031 12.507 0.832031 12.7502V16.4168C0.832031 17.1462 1.12176 17.8456 1.63749 18.3614C2.15321 18.8771 2.85269 19.1668 3.58203 19.1668H16.4154C17.1447 19.1668 17.8442 18.8771 18.3599 18.3614C18.8756 17.8456 19.1654 17.1462 19.1654 16.4168V12.7502C19.1654 12.507 19.0688 12.2739 18.8969 12.102C18.725 11.9301 18.4918 11.8335 18.2487 11.8335ZM9.34786 13.401C9.43504 13.4844 9.53784 13.5499 9.65036 13.5935C9.76009 13.642 9.87873 13.667 9.9987 13.667C10.1187 13.667 10.2373 13.642 10.347 13.5935C10.4596 13.5499 10.5624 13.4844 10.6495 13.401L14.3162 9.73433C14.4888 9.56172 14.5858 9.32761 14.5858 9.0835C14.5858 8.83939 14.4888 8.60527 14.3162 8.43266C14.1436 8.26005 13.9095 8.16308 13.6654 8.16308C13.4213 8.16308 13.1871 8.26005 13.0145 8.43266L10.9154 10.541V1.75016C10.9154 1.50705 10.8188 1.27389 10.6469 1.10198C10.475 0.930073 10.2418 0.833496 9.9987 0.833496C9.75558 0.833496 9.52242 0.930073 9.35052 1.10198C9.17861 1.27389 9.08203 1.50705 9.08203 1.75016V10.541L6.98286 8.43266C6.8974 8.34719 6.79593 8.2794 6.68426 8.23314C6.57259 8.18689 6.4529 8.16308 6.33203 8.16308C6.21116 8.16308 6.09147 8.18689 5.9798 8.23314C5.86813 8.2794 5.76667 8.34719 5.6812 8.43266C5.59573 8.51813 5.52793 8.6196 5.48168 8.73127C5.43542 8.84294 5.41161 8.96262 5.41161 9.0835C5.41161 9.20437 5.43542 9.32405 5.48168 9.43572C5.52793 9.54739 5.59573 9.64886 5.6812 9.73433L9.34786 13.401Z" fill="black" />
                    </svg>
                </a>`;
                    },
                    orderable: false,
                    searchable: false
                },
                {
                    data: 'action',
                    name: 'action',
                    render: function(data, type, row) {
                        if (row.status === 'bench') {
                            return `<div class="relative inline-block text-left">
    <!-- Dropdown Button -->
    <button class="dropdown-button inline-flex justify-center w-full px-4 py-2" onclick="toggleDropdown(this)">
      <svg width="18" height="6" viewBox="0 0 18 6" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4.5 3C4.5 1.75735 3.49265 0.75 2.25 0.75C1.00736 0.75 0 1.75735 0 3C0 4.24265 1.00736 5.25 2.25 5.25C3.49265 5.25 4.5 4.24265 4.5 3ZM11.25 3C11.25 1.75735 10.2427 0.75 9 0.75C7.75735 0.75 6.75 1.75735 6.75 3C6.75 4.24265 7.75735 5.25 9 5.25C10.2427 5.25 11.25 4.24265 11.25 3ZM18 3C18 1.75735 16.9927 0.75 15.75 0.75C14.5073 0.75 13.5 1.75735 13.5 3C13.5 4.24265 14.5073 5.25 15.75 5.25C16.9927 5.25 18 4.24265 18 3Z" fill="black"/>
      </svg>
    </button>
    
    <!-- Dropdown Menu (initially hidden) -->
    <div class="dropdown-menu hidden origin-top-right absolute right-0 bottom-0 mt-2 w-36 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5" style="z-index: 1;">
      <div class="py-1">
        <a class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onclick="updateCandidateStatus(${row.id}, 'hired')" style="cursor:pointer;">Hire</a>
        <a class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onclick="updateCandidateStatus(${row.id}, 'rejected')" style="cursor:pointer;">Reject</a>
      </div>
    </div>
  </div>`;
                        } else {
                            return `<button class="dropdown-button inline-flex justify-center w-full px-4 py-2" style="opacity:.5;">
      <svg width="18" height="6" viewBox="0 0 18 6" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4.5 3C4.5 1.75735 3.49265 0.75 2.25 0.75C1.00736 0.75 0 1.75735 0 3C0 4.24265 1.00736 5.25 2.25 5.25C3.49265 5.25 4.5 4.24265 4.5 3ZM11.25 3C11.25 1.75735 10.2427 0.75 9 0.75C7.75735 0.75 6.75 1.75735 6.75 3C6.75 4.24265 7.75735 5.25 9 5.25C10.2427 5.25 11.25 4.24265 11.25 3ZM18 3C18 1.75735 16.9927 0.75 15.75 0.75C14.5073 0.75 13.5 1.75735 13.5 3C13.5 4.24265 14.5073 5.25 15.75 5.25C16.9927 5.25 18 4.24265 18 3Z" fill="black"/>
      </svg>
    </button>`;
                        }
                    },
                    orderable: false,
                    searchable: false
                },


            ],
            responsive: true,
            dom: '<"top"f>rt<"bottom"ip><"clear">',
            dom: '<"top">rt<"bottom"ip><"clear">',
            dom: 'Bfrtip', // Add the 'B' character for the Buttons extension
            buttons: [{
                extend: 'excel',
                text: 'Export as Excel',
                filename: 'Candidates_Export',
                exportOptions: {
                    columns: ':visible' // Export only visible columns
                }
            }],
            createdRow: function(row, data, dataIndex) {
                $('td', row).addClass('px-6 py-4 whitespace-nowrap text-sm text-gray-800');
            },
            dom: '<"top"l>rt<"bottom"ip><"clear">',
        });

        // Filter functionality
        // $('#search').on('keyup', function() {
        //     table.draw(); // Redraw the DataTable on search input change
        // });

        // $('#status').on('change', function() {
        //     table.draw(); // Redraw the DataTable on status filter change
        // });

        // $('#fromdte, #todte').on('change', function() {
        //     table.draw(); // Redraw the DataTable on date range filter change
        // });

        $('#search, #status, #fromdte, #todte').on('change', function() {
            $('#applications-table').DataTable().draw();
        });

        // Entries per page functionality
        // $('select[name="entries"]').on('change', function() {
        //     var length = $(this).val(); // Get the selected entries per page value
        //     table.page.len(length).draw(); // Change DataTable entries per page and redraw
        // });

        // Clear filters
        $('.clear-filters').on('click', function() {
            $('#search').val(''); // Clear search input
            $('#status').val(''); // Reset status filter
            $('#fromdte, #todte').val(''); // Reset date filters
            table.draw(); // Redraw the DataTable
        });


    });


    // Generic function to update the status
    function updateCandidateStatus(candidateId, status) {
        $.ajax({
            url: '{{ route("candidates-status.update") }}', // Route for updating the status
            type: 'POST',
            data: {
                _token: '{{ csrf_token() }}', // Include CSRF token for security
                id: candidateId, // Send the candidate ID
                status: status // Send the updated status
            },
            success: function(response) {
                if (response.success) {
                    $('#applications-table').DataTable().ajax.reload(); // Reload the DataTable to reflect changes
                } else {
                    $('#applications-table').DataTable().ajax.reload();
                    alert('Failed to update status');
                }
            },
            error: function(xhr) {
                console.log(xhr.responseText);
            }
        });
    }

    // Event handler for checkbox change
    $(document).on('change', '#shortlistbox', function() {
        var rowData = $('#applications-table').DataTable().row($(this).closest('tr')).data(); // Get row data
        var status = $(this).is(':checked') ? 'shortlisted' : 'pending'; // Change status based on checkbox

        if ($(this).closest('td').index() == 15) { // Check if it's the shortlist column
            status = $(this).is(':checked') ? 'shortlisted' : 'pending';
        } else if ($(this).closest('td').index() == 16) { // Check if it's the interview call column
            status = $(this).is(':checked') ? 'interviewed' : 'pending';
        } else if ($(this).closest('td').index() == 17) { // Check if it's the interview call column
            status = $(this).is(':checked') ? 'bench' : 'pending';
        }

        // Call the generic function to update the status
        updateCandidateStatus(rowData.id, status);
    });

    function toggleDropdown(button) {
        // Close all open dropdowns
        document.querySelectorAll('.dropdown-menu').forEach(function(menu) {
            if (!menu.classList.contains('hidden')) {
                menu.classList.add('hidden');
            }
        });

        // Find the dropdown-menu within the same parent as the button
        const dropdown = button.parentElement.querySelector('.dropdown-menu');

        // Toggle the 'hidden' class to open/close this specific dropdown
        dropdown.classList.toggle('hidden');
    }

    function toggleDropdown(button) {
        // Close all open dropdowns
        document.querySelectorAll('.dropdown-menu').forEach(function(menu) {
            if (!menu.classList.contains('hidden')) {
                menu.classList.add('hidden');
            }
        });

        // Find the dropdown-menu within the same parent as the button
        const dropdown = button.parentElement.querySelector('.dropdown-menu');

        // Toggle the 'hidden' class to open/close this specific dropdown
        dropdown.classList.toggle('hidden');

        // If the dropdown is open, listen for outside clicks
        if (!dropdown.classList.contains('hidden')) {
            document.addEventListener('click', handleOutsideClick);
        }
    }

    // Function to handle clicks outside the dropdown
    function handleOutsideClick(event) {
        // Check if the clicked element is part of any dropdown or button
        const dropdowns = document.querySelectorAll('.dropdown-menu');
        let clickedInside = false;

        dropdowns.forEach(function(dropdown) {
            const button = dropdown.previousElementSibling; // Assuming button is the previous sibling
            if (dropdown.contains(event.target) || button.contains(event.target)) {
                clickedInside = true;
            }
        });

        // If the click is outside all dropdowns, close them
        if (!clickedInside) {
            document.querySelectorAll('.dropdown-menu').forEach(function(menu) {
                menu.classList.add('hidden');
            });

            // Remove the outside click listener when all dropdowns are closed
            document.removeEventListener('click', handleOutsideClick);
        }
    }



    $(document).on('click', '.view-details', function() {
        var fileName = $(this).data('file_name'); // Get the value of `file_name` from the button
        console.log(fileName);
        var url = `/assets/files/${fileName}`; // Construct the path to the file

        // Open the PDF file in a new tab
        window.open(url, '_blank');
    });
</script>


@endsection