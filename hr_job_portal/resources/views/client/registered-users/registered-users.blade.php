@extends('admin.layouts.app')
@section('main-content')

<div class="max-h-full h-full px-4 pb-6 max-sm:px-0">
    <h1 class="text-3xl text-black font-bold leading-10">Registered Users</h1>
    <div class="p-4 bg-white shadow-[rgba(99,99,99,0.2)_0px_2px_8px_0px] rounded-2xl mt-6">
        <div class="flex justify-between items-center">
            <button
                class="clear-filters px-3 py-2 bg-[#127285] text-white font-medium text-sm rounded-lg border-[#127285] border hover:bg-transparent hover:text-[#127285] transition-all ease-in-out duration-200">CLEAR
                FILTERS</button>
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
        <h3 class="text-xl font-medium">Application List</h3>
        <div class="mt-3">
            <div class="flex flex-col">
                <div class="-m-1.5 overflow-x-auto">
                    <div class="p-1.5 min-w-full inline-block align-middle">
                        <div class="overflow-hidden">
                            <table class="min-w-full mt-6" id="registeredUsersTable">
                                <thead>
                                    <tr class="bg-[#EDF4FB]">
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase rounded-s-md">No</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Username</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Email</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Status</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Created At</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase rounded-e-md">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <!-- Data will be inserted here using Ajax -->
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
                <p>Are you sure you want to <span id="actionType"></span> this user?</p>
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
        const table = $('#registeredUsersTable').DataTable({
            processing: true,
            serverSide: true,
            pageLength: 10,
            ajax: {
                url: `{{ route('get.registered-users.data') }}`,
                data: function(d) {
                    d.search = $('#search').val();
                    d.status = $('#status').val();
                    d.fromDate = $('#fromdte').val();
                    d.toDate = $('#todte').val();
                }
            },
            columns: [
                { data: 'id', name: 'id' },
                { data: 'name', name: 'name' },
                { data: 'email', name: 'email' },
                {
                    data: 'status',
                    name: 'status',
                    render: function(data) {
                        return data === 'approve' ? 'Approved' : data === 'reject' ? 'Rejected' : 'Pending';
                    }
                },
                { data: 'created_at', name: 'created_at' },
                {
                    data: null,
                    render: function(data, type, row) {
                        if (row.status === 'approve') {
                            return `<span class="bg-gray-400 text-white px-4 py-1 rounded-md">Approved</span>`;
                        } else if (row.status === 'reject') {
                            return `<span class="bg-gray-400 text-white px-4 py-1 rounded-md">Rejected</span>`;
                        } else {
                            return `
                                <div class="flex justify-between gap-x-2">
                                    <button class="approve-btn bg-green-600 text-white px-4 py-1 rounded-md" data-id="${row.id}" data-action="approve">Approve</button>
                                    <button class="reject-btn bg-red-600 text-white px-4 py-1 rounded-md" data-id="${row.id}" data-action="reject">Reject</button>
                                </div>
                            `;
                        }
                    }
                }
            ],
            createdRow: function(row, data, dataIndex) {
                $('td', row).addClass('px-6 py-4 whitespace-nowrap text-sm text-gray-800');
            },
            dom: '<"top"l>rt<"bottom"ip><"clear">',
        });

        $('#search, #status, #fromdte, #todte').on('change', function() {
            $('#registeredUsersTable').DataTable().draw();
        });

        $('.clear-filters').on('click', function() {
            $('#search').val(''); // Clear search input
            $('#status').val(''); // Reset status filter
            $('#fromdte, #todte').val(''); // Reset date filters
            table.draw(); // Redraw the DataTable
        });


        $('#registeredUsersTable').on('click', '.approve-btn, .reject-btn', function() {
            const action = $(this).data('action');
            const userId = $(this).data('id');
            showModal(action, userId);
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

        function updateApprovedUsersCount() {
            fetch("{{ route('approved-users.count') }}")
                .then(response => response.json())
                .then(data => {
                    if (data && data.approvedCount !== undefined) {
                        $("#approved-users-count").text(data.approvedCount);
                    }
                })
                .catch(error => console.error("Error fetching approved users count:", error));
        }

        // Call once on load and update every 30 seconds
        updateApprovedUsersCount();
        setInterval(updateApprovedUsersCount, 5000);

        function handleAction(action, userId) {
            const url = action === 'approve' ? `/admin/registered-users/approve/${userId}` : `/admin/registered-users/reject/${userId}`;

            $.ajax({
                url: url,
                method: 'GET',
                success: function(response) {
                    alert(response.success);
                    closeModal();
                    table.ajax.reload(); // Reload the DataTable to reflect the status update
                    updateApprovedUsersCount(); // Update the count immediately after approval or rejection
                },
                error: function() {
                    alert('An error occurred. Please try again.');
                    closeModal();
                }
            });
        }
    });
</script>



@endsection