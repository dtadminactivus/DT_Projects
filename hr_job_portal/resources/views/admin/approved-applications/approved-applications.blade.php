@extends('admin.layouts.app')
@section('main-content')

<div class="max-h-full h-full px-4 pb-6 max-sm:px-0">
    <h1 class="text-3xl text-black font-bold leading-10">Approved Applications</h1>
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
            <!-- <div class="flex-1">
                <label for="status" class="mb-2 block text-[#808080]">Status</label>
                <select name="" id="status"
                    class="border-[1.5px] border-[#D9D9D9] text-[#808080] rounded-lg pl-2 pr-6 py-2 w-full">
                    <option value="">All</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interviewed">Interviewed</option>
                    <option value="hired">Hired</option>
                    <option value="rejected">Rejected</option>
                    <option value="pending">Pending</option>
                </select>
            </div> -->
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
                            <table class="min-w-full mt-6" id="approvedCandidatesTable">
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
                                            Qualification</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Experience</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">
                                            Position</th>
                                        <th class="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase rounded-e-md">
                                            Requested by</th>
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
        // Initialize the DataTable and store it in a variable
        const table = $('#approvedCandidatesTable').DataTable({
            processing: true,
            serverSide: true,
            ajax: {
                url: `{{ route('get.approved.candidates') }}`, // Correct route for fetching approved candidates
                data: function(d) {
                    d.search = $('#search').val();
                    d.status = $('#status').val();
                    d.fromDate = $('#fromdte').val();
                    d.toDate = $('#todte').val();
                    d.qualification = $('#qualification').val();
                    d.client_role = $('#client').val(); // Client role filter
                }
            },
            columns: [
                { data: 'id', name: 'id' },
                { data: 'job_id', name: 'job_id' },
                { data: 'applied_on', name: 'applied_on' },
                { data: 'name', name: 'name' },
                { data: 'email', name: 'email' },
                { data: 'gender', name: 'gender' },
                { data: 'qualification', name: 'qualification' },
                { data: 'exp', name: 'exp' },
                { data: 'position', name: 'position' },
                { data: 'user_name', name: 'user_name' }
            ],
            createdRow: function(row, data) {
                $('td', row).addClass('px-6 py-4 whitespace-nowrap text-sm text-gray-800');
            },
            dom: '<"top"l>rt<"bottom"ip><"clear">',
        });

        // Trigger table redraw on filter changes
        $('#search, #status, #fromdte, #todte, #client').on('change', function() {
            table.draw();
        });

        // Clear filters and reset table
        $('.clear-filters').on('click', function() {
            $('#search').val('');
            $('#status').val('');
            $('#fromdte, #todte').val('');
            $('#client').val('');
            table.draw();
        });
    });
</script>



@endsection