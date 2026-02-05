@extends('admin.layouts.app')
@section('main-content')

<div class="max-h-full h-full px-4 pb-6 max-sm:px-0">
    <h1 class="text-3xl text-black font-bold leading-10">Request Applications</h1>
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
                            <table class="min-w-full mt-6" id="benchCandidatesTable">
                                <thead>
                                    <tr class="bg-[#EDF4FB]">
                                        <th
                                            class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase rounded-s-md">
                                            No</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Job
                                            ID</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Applied On</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase hidden">
                                            Name</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase hidden">
                                            Email</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Gender</th>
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
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase rounded-e-md">
                                            Request Application</th>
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
        const table = $('#benchCandidatesTable').DataTable({
            processing: true,
            serverSide: true,
            pageLength: 10,
            searchable: false,
            
            ajax: {
    url: `{{ route('candidates.bench.data') }}`,
    data: function(d) {
        d.search = $('#search').val();
        d.status = $('#status').val();
        d.fromDate = $('#fromdte').val();
        d.toDate = $('#todte').val();
        d.qualification = $('#qualification').val(); // Add qualification search field
    }
}, // Route for fetching data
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
                    name: 'name',
                    visible: false 
                },
                {
                    data: 'email',
                    name: 'email',
                    visible: false 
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
                    data: 'position',
                    name: 'position'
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
                    data: 'request', // Checkbox column
                    orderable: false,
                    searchable: false,
                    render: function(data, type, row) {
                        const isChecked = data === 2 ? 'checked' : '';
                        const isDisabled = data === 2 ? 'disabled' : '';
                        return `<input type="checkbox" class="request-application-checkbox" value="${row.id}" ${isChecked} ${isDisabled} />`;
                    }
                }
            ],
            createdRow: function(row, data, dataIndex) {
                $('td', row).addClass('px-6 py-4 whitespace-nowrap text-sm text-gray-800');
            },
            dom: '<"top"l>rt<"bottom"ip><"clear">',
        });

        $('#search, #status, #fromdte, #todte').on('change', function() {
            $('#benchCandidatesTable').DataTable().draw();
        });
        $('.clear-filters').on('click', function() {
            $('#search').val(''); // Clear search input
            $('#status').val(''); // Reset status filter
            $('#fromdte, #todte').val(''); // Reset date filters
            table.draw(); // Redraw the DataTable
        });

        function updateNotificationCount() {
        fetch("{{ route('notification.count') }}")
            .then(response => response.json())
            .then(data => {
                if (data) {
                    const userRole = {{ Auth::user()->role }};
                    if (userRole === 1) {
                        $("#notification-count-role-1").text(data.notifyCount);
                    } else if (userRole === 2 || userRole === 3) {
                        $("#notification-count-role-2").text(data.notifyCount2);
                    }
                }
            })
            .catch(error => console.error("Error fetching notification count:", error));
    }

    // Call once on load and then every 30 seconds
    updateNotificationCount();
    setInterval(updateNotificationCount, 5000);

        // Event listener for checkbox change
        $('#benchCandidatesTable tbody').on('change', '.request-application-checkbox', function() {
            const checkbox = $(this); // Capture the current checkbox element

            if (checkbox.is(':checked')) {
                // Get the row data from DataTable
                const rowData = table.row(checkbox.closest('tr')).data();
                
                // Send an AJAX request to store data
                $.ajax({
                    url: "{{ route('store.pending.candidate') }}",
                    type: 'POST',
                    data: {
                        job_id: rowData.job_id,
                        applied_on: rowData.applied_on,
                        name: rowData.name,
                        email: rowData.email,
                        contact: rowData.contact,
                        gender: rowData.gender,
                        qualification: rowData.qualification,
                        exp: rowData.exp,
                        position: rowData.position,
                        location: rowData.location,
                        native_location: rowData.native_location,
                        current_location: rowData.current_location,
                        file_name: rowData.file_name,
                        client_role_id: rowData.client_role_id,
                        status: rowData.status,
                        _token: '{{ csrf_token() }}'
                    },
                    success: function(response) {
                        if (response.success) {
                            console.log(response.message);
                            checkbox.prop('disabled', true); 
                            updateNotificationCount();// Disable the checkbox on success
                        } else {
                            console.error("Failed to store data");
                            checkbox.prop('checked', false); // Uncheck if there's an error
                        }
                    },
                    error: function(xhr) {
                        console.error("Error: ", xhr.responseText);
                        checkbox.prop('checked', false); // Uncheck if there's an error
                    }
                });
            }
        });
    });
</script>

@endsection