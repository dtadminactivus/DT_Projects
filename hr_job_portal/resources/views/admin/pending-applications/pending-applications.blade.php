@extends('admin.layouts.app')
@section('main-content')

<div class="max-h-full h-full px-4 pb-6 max-sm:px-0">
    <h1 class="text-3xl text-black font-bold leading-10">Pending Applications</h1>
    <div class="p-4 bg-white shadow-[rgba(99,99,99,0.2)_0px_2px_8px_0px] rounded-2xl mt-6">
        <div class="flex justify-between items-center">
            <button
                class="clear-filters px-3 py-2 bg-[#127285] text-white font-medium text-sm rounded-lg border-[#127285] border hover:bg-transparent hover:text-[#127285] transition-all ease-in-out duration-200">
                CLEAR FILTERS</button>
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
            <div class="flex-1 mb-4">
        <label for="client" class="mb-2 block text-gray-600">Client</label>
        <select name="client" id="client"
                class="border-[1.5px] border-gray-300 text-gray-600 rounded-lg pl-2 pr-6 py-2 w-full">
            <option value="">All</option>
            @foreach ($approvedUsers as $approvedUser)
                <option value="{{ $approvedUser->role }}">{{ $approvedUser->name }}</option>
            @endforeach
        </select>
    </div>


            <div class="flex-1">
                <label for="status" class="mb-2 block text-[#808080]">Status</label>
                <select name="" id="status"
                    class="border-[1.5px] border-[#D9D9D9] text-[#808080] rounded-lg pl-2 pr-6 py-2 w-full">
                    <option value="">All</option>
                    <option value="approve">Approved</option>
                    <option value="rejected">Rejected</option>
                    <option value="pending">Pending</option>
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
        <div class="flex justify-between">
            <h3 class="text-xl font-medium">Application List</h3>
            <button id="allApproveBtn" class="bg-[#127285] border-[1px] border-[#127285] hover:bg-transparent text-white hover:text-[#127285] transition-all ease-in-out duration-200 px-4 py-2 rounded-lg">Approve All</button>
        </div>
        <div class="mt-3">
            <div class="flex flex-col">
                <div class="-m-1.5 overflow-x-auto">
                    <div class="p-1.5 min-w-full inline-block align-middle">
                        <div class="overflow-hidden">
                            <table class="min-w-full mt-6" id="pendingCandidatesTable">
                                <thead>
                                    <tr class="bg-[#EDF4FB]">
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase rounded-s-md">No</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Job ID</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Applied On</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Name</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Gender</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Email</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Qualification</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Experience</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Position</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase ">Status</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Actions</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase rounded-e-md">Request by</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-[#D2D2D2]">
                                    <!-- Data will be populated here by DataTables -->
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Confirmation Modal -->
    <div id="confirmModal" class="fixed inset-0 flex items-center justify-center z-50 hidden">
        <div class="bg-white rounded-lg shadow-lg w-1/3 z-[1]">
            <div class="p-4 border-b">
                <h5 class="text-lg font-bold" id="confirmModalLabel">Confirm Action</h5>
                <button type="button" class="absolute top-0 right-0 p-2 text-gray-400 hover:text-gray-600" onclick="closeModal()">
                    &times;
                </button>
            </div>
            <div class="p-4">
                <p>Are you sure you want to <span id="actionType"></span> this candidate?</p>
            </div>
            <div class="p-4 border-t flex justify-end">
                <button type="button" class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400" onclick="closeModal()">Cancel</button>
                <button type="button" class="ml-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700" id="confirmAction">Confirm</button>
            </div>
        </div>
        <div class="fixed inset-0 bg-black opacity-50"></div>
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
        const table = $('#pendingCandidatesTable').DataTable({
            processing: true,
            serverSide: true,
            
            ajax: {
                url: `{{ route('get.pending.candidates') }}`,
                data: function(d) {
                    d.search = $('#search').val();
                    d.status = $('#status').val();
                    d.fromDate = $('#fromdte').val();
                    d.toDate = $('#todte').val();
                    d.qualification = $('#qualification').val();
                    d.client_role = $('#client').val();// Add qualification search field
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
                    data: 'gender',
                    name: 'gender'
                },
                {
                    data: 'email',
                    name: 'email'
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
                    data: 'status',
                    name: 'status',
                    render: function(data) {
                        if (data === 'approve') return 'Approved';
                        if (data === 'reject') return 'Rejected';
                        return 'Pending';
                    }
                },
                {
                    data: null,
                    render: function(data, type, row) {
                        if (row.status === 'approve') {
                            return `<span class="bg-gray-400 text-white px-4 py-1 rounded-md">Approved</span>`;
                        } else if (row.status === 'reject') {
                            return `<span class="bg-gray-400 text-white px-4 py-1 rounded-md">Rejected</span>`;
                        } else {
                            return `
                                <div class="flex justify-between gap-x-4">
                                    <button class="approve-btn bg-green-600 text-white px-4 py-1 rounded-md" data-id="${row.id}" data-action="approve">Approve</button>
                                    <button class="reject-btn bg-red-600 text-white px-4 py-1 rounded-md" data-id="${row.id}" data-action="reject">Reject</button>
                                </div>
                            `;
                        }
                    }
                },
                {
                    data: 'user_name',
                    name: 'user_name'
                },
            ],
            createdRow: function(row, data, dataIndex) {
                $('td', row).addClass('px-6 py-4 whitespace-nowrap text-sm text-gray-800');
            },
            dom: '<"top"l>rt<"bottom"ip><"clear">',
        });

        $('#search, #status, #fromdte, #todte').on('change', function() {
            $('#pendingCandidatesTable').DataTable().draw();
        });
        $('#client').on('change', function() {
        table.draw();
    });

        $('.clear-filters').on('click', function() {
            $('#search').val(''); // Clear search input
            $('#status').val('');
            $('#client').val('');  // Reset status filter
            $('#fromdte, #todte').val(''); // Reset date filters
            table.draw(); // Redraw the DataTable
        });

        $('#pendingCandidatesTable tbody').on('click', '.approve-btn, .reject-btn', function() {
            const action = $(this).data('action');
            const candidateId = $(this).data('id');
            showModal(action, candidateId);
        });

        function showModal(action, id) {
            $('#confirmModal').removeClass('hidden');
            $('#actionType').text(action.charAt(0).toUpperCase() + action.slice(1));
            $('#confirmAction').off('click').on('click', function() {
                handleAction(action, id);
            });
        }

        window.closeModal = function() {
            $('#confirmModal').addClass('hidden');
        }

        function handleAction(action, id) {
            $.ajax({
                url: "{{ route('admin.update.pending.candidates', ':id') }}".replace(':id', id),
                method: 'POST',
                data: {
                    _token: '{{ csrf_token() }}',
                    status: action
                },
                success: function(response) {
                    closeModal();
                    $('#pendingCandidatesTable').DataTable().ajax.reload();
                    alert(response.message);
                    updateNotificationCount(); // Call to update notification count after successful action
                },
                error: function(xhr) {
                    alert(xhr.responseJSON.message || 'An error occurred. Please try again.');
                }
            });
        }

        $('#allApproveBtn').on('click', function() {
    const selectedClientRole = $('#client').val(); // Get the selected client role
   
    const pendingCandidateIds = [];

    // Iterate over each row to find candidates with pending status
    table.rows().every(function() {
        const data = this.data();
        console.log(data.client_role_id);
        // Check if status is pending and if client role matches or if no client role is selected
        if (data.status === 'pending' && (!selectedClientRole || data.client_role_id == selectedClientRole)) {
            pendingCandidateIds.push(data.id);
        }
    });

    // Check if any pending candidates are found
    if (pendingCandidateIds.length === 0) {
        alert('No pending candidates to approve for the selected client.');
        return;
    }

    // Send the AJAX request to update the status of the selected candidates
    $.ajax({
        url: "{{ route('admin.update.pending.candidates.bulk') }}",
        method: 'POST',
        data: {
            _token: '{{ csrf_token() }}',
            ids: pendingCandidateIds,
            status: 'approve'
        },
        success: function(response) {
            $('#pendingCandidatesTable').DataTable().ajax.reload();
            alert(response.message);
            updateNotificationCount(); // Call to update notification count after bulk approval
        },
        error: function(xhr) {
            alert(xhr.responseJSON.message || 'An error occurred. Please try again.');
        }
    });
});


        // Notification count update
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
    });
</script>


@endsection