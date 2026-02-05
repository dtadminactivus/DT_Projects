@extends('admin.layouts.app')
@section('main-content')

<div class="max-h-full h-full px-4 pb-6 max-sm:px-0">
    <h1 class="text-3xl text-black font-bold leading-10">Applications (Admin Two)</h1>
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
    <label for="gender" class="mb-2 block text-[#808080]">Gender</label>
    <select id="gender"
        class="border-[1.5px] border-[#D9D9D9] text-[#808080] rounded-lg pl-2 pr-6 py-2 w-full">
        <option value="">All</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
        <option value="other">Other</option>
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
        <div class="mt-3">
            <div class="flex flex-col">
                <div class="-m-1.5 overflow-x-auto">
                    <div class="p-1.5 min-w-full inline-block align-middle">
                        <div class="overflow-hidden">
                            <table class="min-w-full mt-6" id="applicationsTwoTable">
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
                                            Gender</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Contact</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Position</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Experience</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Qualification</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Current Location</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Native Location</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Job Location</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            View Resume</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase rounded-e-md">
                                            Download Resume</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-[#D2D2D2]">

                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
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
        
        $('#applicationsTwoTable').DataTable({
            processing: true,
            serverSide: true,
            ajax: {
                url: `{{ route('get.approved.application.two') }}`,
                data: function(d) {
                    // Passing filter data from the form inputs
                    d.search = $('#search').val();
                    d.status = $('#status').val();
                    d.gender = $('#gender').val();
                    d.fromDate = $('#fromdte').val();
                    d.toDate = $('#todte').val();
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
                    data: 'gender',
                    name: 'gender'
                },
                {
                    data: 'contact',
                    name: 'contact'
                },
                {
                    data: 'position',
                    name: 'position'
                },
                {
                    data: 'exp',
                    name: 'exp'
                },
                {
                    data: 'qualification',
                    name: 'qualification'
                },
                {
                    data: 'current_location',
                    name: 'current_location'
                },
                {
                    data: 'native_location',
                    name: 'native_location'
                },
                {
                    data: 'location',
                    name: 'location'
                },
                {
                    data: 'file_name',
                    name: 'file_name',
                    render: function(data, type, row) {
                      // Check what the row object contains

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
            ],
            createdRow: function(row, data) {
                $('td', row).addClass('px-6 py-4 whitespace-nowrap text-sm text-gray-800');
            },
            dom: '<"top"l>rt<"bottom"ip><"clear">',
        });

        $('#search, #status,#gender, #fromdte, #todte').on('change', function() {
            $('#applicationsTwoTable').DataTable().draw();
        });
       

        $('.clear-filters').on('click', function() {
    $('#search').val(''); // Clear search input
    $('#status').val(''); // Reset status filter
    $('#fromdte, #todte').val(''); // Reset date filters
    $('#gender').val(''); // Reset gender filter
    $('#applicationsTwoTable').DataTable().draw();
});



        // Handle view button click
        $(document).on('click', '.view-details', function() {
            var fileName = $(this).data('file_name');
            var url = `/assets/files/${fileName}`;
            window.open(url, '_blank');
        });
    });
</script>

@endsection