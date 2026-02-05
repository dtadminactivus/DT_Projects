<!-- Sidebar -->
<aside
    class="fixed top-0 left-0 z-40 w-56 flex flex-col justify-between h-screen pt-14 transition-transform -translate-x-full bg-white md:translate-x-0"
    aria-label="Sidenav" id="drawer-navigation">
    <div class="overflow-y-auto sidebar-scroll pt-12 py-5 h-full bg-[#127285]">

        <ul class="space-y-2 sidebar-scroll">
            <li>
                <a href="{{ route('admin.dashboard') }}" class="flex items-center px-2 pl-6 py-4 text-base font-medium text-gray-900 
                            {{ Route::is('admin.dashboard') ? 'bg-[#f9f9f9] border-l-4 border-[#127285] text-[#127285]' : 'text-white' }} 
                            hover:bg-[#f9f9f9] duration-75 group">
                    <svg aria-hidden="true"
                        class="w-6 h-6 transition duration-75 group-hover:fill-[#f9f9f9] {{ Route::is('admin.dashboard') ? 'fill-[#f9f9f9]' : '' }} "
                        viewBox="0 0 23 24" fill="#127285" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M20.4291 10.2856H13.572C13.0986 10.2856 12.7148 10.6694 12.7148 11.1428V21.4285C12.7148 21.9019 13.0986 22.2856 13.572 22.2856H20.4291C20.9025 22.2856 21.2863 21.9019 21.2863 21.4285V11.1428C21.2863 10.6694 20.9025 10.2856 20.4291 10.2856Z"
                            stroke="#f9f9f9"
                            class="group-hover:stroke-[#127285]  {{ Route::is('admin.dashboard') ? 'stroke-[#127285]' : '' }}"
                            stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                        <path
                            d="M20.4291 1H13.572C13.0986 1 12.7148 1.38376 12.7148 1.85714V5.30286C12.7148 5.77624 13.0986 6.16 13.572 6.16H20.4291C20.9025 6.16 21.2863 5.77624 21.2863 5.30286V1.85714C21.2863 1.38376 20.9025 1 20.4291 1Z"
                            stroke="#f9f9f9"
                            class="group-hover:stroke-[#127285] active:stroke-[#127285] {{ Route::is('admin.dashboard') ? 'stroke-[#127285]' : '' }}"
                            stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                        <path
                            d="M8.71429 1H1.85714C1.38376 1 1 1.38376 1 1.85714V12.1429C1 12.6162 1.38376 13 1.85714 13H8.71429C9.18767 13 9.57143 12.6162 9.57143 12.1429V1.85714C9.57143 1.38376 9.18767 1 8.71429 1Z"
                            stroke="#f9f9f9"
                            class="group-hover:stroke-[#127285] active:stroke-[#127285] {{ Route::is('admin.dashboard') ? 'stroke-[#127285]' : '' }}"
                            stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                        <path
                            d="M8.71429 17.1255H1.85714C1.38376 17.1255 1 17.5092 1 17.9826V21.4283C1 21.9017 1.38376 22.2855 1.85714 22.2855H8.71429C9.18767 22.2855 9.57143 21.9017 9.57143 21.4283V17.9826C9.57143 17.5092 9.18767 17.1255 8.71429 17.1255Z"
                            stroke="#f9f9f9"
                            class="group-hover:stroke-[#127285] active:stroke-[#127285] {{ Route::is('admin.dashboard') ? 'stroke-[#127285]' : '' }}"
                            stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>

                    <span
                        class="ml-3 group-hover:text-[#127285] {{ Route::is('admin.dashboard') ? 'text-[#127285]' : 'text-white' }}">Dashboard</span>
                </a>
            </li>

            <li>
                <a href="{{ route('candidates') }}" class="flex items-center px-2 pl-6 py-4 text-base font-medium text-gray-900 
                            {{ Route::is('candidates') ? 'bg-[#f9f9f9] border-l-4 border-[#127285] text-[#127285]' : 'text-white' }} 
                            hover:bg-[#f9f9f9] duration-75 group">
                    <svg aria-hidden="true"
                        class="w-6 h-6 transition duration-75 {{ Route::is('candidates') ? 'fill-[#f9f9f9]' : '' }}"
                        viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="1.75" y="10.75" width="4.5" height="6.5" stroke="white"
                            class="group-hover:stroke-[#127285] active:stroke-[#127285] {{ Route::is('candidates') ? 'stroke-[#127285]' : '' }}"
                            stroke-width="1.5" />
                        <rect x="6.75" y="4.75" width="4.5" height="12.5" stroke="white"
                            class="group-hover:stroke-[#127285] active:stroke-[#127285] {{ Route::is('candidates') ? 'stroke-[#127285]' : '' }}"
                            stroke-width="1.5" />
                        <rect x="11.75" y="0.75" width="4.5" height="16.5" stroke="white"
                            class="group-hover:stroke-[#127285] active:stroke-[#127285] {{ Route::is('candidates') ? 'stroke-[#127285]' : '' }}"
                            stroke-width="1.5" />
                        <rect y="17" width="18" height="1" fill="white"
                            class="group-hover:stroke-[#127285] active:stroke-[#127285] {{ Route::is('candidates') ? 'stroke-[#127285]' : '' }}" />
                    </svg>

                    <span
                        class="ml-3 group-hover:text-[#127285] {{ Route::is('candidates') ? 'text-[#127285]' : 'text-white' }}">Applications</span>
                </a>
            </li>

            <li>
                <a href="{{ route('admin.pending-applications') }}" class="flex items-center px-2 pl-6 py-4 text-base font-medium text-gray-900 
                            {{ Route::is('admin.pending-applications') ? 'bg-[#f9f9f9] border-l-4 border-[#127285] text-[#127285]' : 'text-white' }} 
                            hover:bg-[#f9f9f9] duration-75 group">
                    <svg width="19" height="21" viewBox="0 0 19 21"
                        class="w-6 h-6 transition duration-75 {{ Route::is('admin.pending-applications') ? 'fill-[#f9f9f9]' : '' }}"
                        fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            class="group-hover:fill-[#127285] active:fill-[#127285] {{ Route::is('admin.pending-applications') ? 'fill-[#127285]' : '' }}"
                            d="M14 21C12.6167 21 11.4375 20.5125 10.4625 19.5375C9.4875 18.5625 9 17.3833 9 16C9 14.6167 9.4875 13.4375 10.4625 12.4625C11.4375 11.4875 12.6167 11 14 11C15.3833 11 16.5625 11.4875 17.5375 12.4625C18.5125 13.4375 19 14.6167 19 16C19 17.3833 18.5125 18.5625 17.5375 19.5375C16.5625 20.5125 15.3833 21 14 21ZM15.675 18.375L16.375 17.675L14.5 15.8V13H13.5V16.2L15.675 18.375ZM2 20C1.45 20 0.979167 19.8042 0.5875 19.4125C0.195833 19.0208 0 18.55 0 18V4C0 3.45 0.195833 2.97917 0.5875 2.5875C0.979167 2.19583 1.45 2 2 2H6.175C6.35833 1.41667 6.71667 0.9375 7.25 0.5625C7.78333 0.1875 8.36667 0 9 0C9.66667 0 10.2625 0.1875 10.7875 0.5625C11.3125 0.9375 11.6667 1.41667 11.85 2H16C16.55 2 17.0208 2.19583 17.4125 2.5875C17.8042 2.97917 18 3.45 18 4V10.25C17.7 10.0333 17.3833 9.85 17.05 9.7C16.7167 9.55 16.3667 9.41667 16 9.3V4H14V7H4V4H2V18H7.3C7.41667 18.3667 7.55 18.7167 7.7 19.05C7.85 19.3833 8.03333 19.7 8.25 20H2ZM9 4C9.28333 4 9.52083 3.90417 9.7125 3.7125C9.90417 3.52083 10 3.28333 10 3C10 2.71667 9.90417 2.47917 9.7125 2.2875C9.52083 2.09583 9.28333 2 9 2C8.71667 2 8.47917 2.09583 8.2875 2.2875C8.09583 2.47917 8 2.71667 8 3C8 3.28333 8.09583 3.52083 8.2875 3.7125C8.47917 3.90417 8.71667 4 9 4Z"
                            fill="#E8EAED" />
                    </svg>


                    <span
                        class="ml-3 group-hover:text-[#127285] {{ Route::is('admin.pending-applications') ? 'text-[#127285]' : 'text-white' }}">Pending
                        Applications</span>
                </a>
            </li>
            <li>
                <a href="{{ route('admin.approved-applications') }}" class="flex items-center px-2 pl-6 py-4 text-base font-medium text-gray-900 
                            {{ Route::is('admin.approved-applications') ? 'bg-[#f9f9f9] border-l-4 border-[#127285] text-[#127285]' : 'text-white' }} 
                            hover:bg-[#f9f9f9] duration-75 group">
                    <svg width="20" height="16"
                        class="w-6 h-6 transition duration-75 {{ Route::is('admin.approved-applications') ? 'fill-[#f9f9f9]' : '' }}"
                        viewBox="0 0 20 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            class="group-hover:fill-[#127285] active:fill-[#127285] {{ Route::is('admin.approved-applications') ? 'fill-[#127285]' : '' }}"
                            d="M3.55 16.0008L0 12.4508L1.4 11.0508L3.525 13.1758L7.775 8.92578L9.175 10.3508L3.55 16.0008ZM3.55 8.00078L0 4.45078L1.4 3.05078L3.525 5.17578L7.775 0.925781L9.175 2.35078L3.55 8.00078ZM11 14.0008V12.0008H20V14.0008H11ZM11 6.00078V4.00078H20V6.00078H11Z"
                            fill="#E8EAED" />
                    </svg>

                    <span
                        class="ml-3 group-hover:text-[#127285] {{ Route::is('admin.approved-applications') ? 'text-[#127285]' : 'text-white' }}">Approved
                        Applications</span>
                </a>
            </li>
            <li>
                <a href="{{ route('admin.registered-users') }}" class="flex items-center px-2 pl-6 py-4 text-base font-medium text-gray-900 
            {{ Route::is('admin.registered-users') ? 'bg-[#f9f9f9] border-l-4 border-[#127285] text-[#127285]' : 'text-white' }} 
            hover:bg-[#f9f9f9] duration-75 group">
                    <svg class="w-6 h-6 transition duration-75 {{ Route::is('admin.registered-users') ? 'fill-[#f9f9f9]' : '' }}"
                        viewBox="0 0 20 17" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            class="group-hover:fill-[#127285] active:fill-[#127285] {{ Route::is('admin.registered-users') ? 'fill-[#127285]' : '' }}"
                            d="M0 16V13.2C0 12.65 0.141667 12.1333 0.425 11.65C0.708333 11.1667 1.1 10.8 1.6 10.55C2.45 10.1167 3.40833 9.75 4.475 9.45C5.54167 9.15 6.71667 9 8 9C8.5 9 8.9875 9.025 9.4625 9.075C9.9375 9.125 10.4 9.2 10.85 9.3L9.1 11.05C8.91667 11.0167 8.7375 11 8.5625 11H8C6.81667 11 5.75417 11.1417 4.8125 11.425C3.87083 11.7083 3.1 12.0167 2.5 12.35C2.35 12.4333 2.22917 12.55 2.1375 12.7C2.04583 12.85 2 13.0167 2 13.2V14H8.25L10.25 16H0ZM13.55 16.4L10.1 12.95L11.5 11.55L13.55 13.6L18.6 8.55L20 9.95L13.55 16.4ZM8 8C6.9 8 5.95833 7.60833 5.175 6.825C4.39167 6.04167 4 5.1 4 4C4 2.9 4.39167 1.95833 5.175 1.175C5.95833 0.391667 6.9 0 8 0C9.1 0 10.0417 0.391667 10.825 1.175C11.6083 1.95833 12 2.9 12 4C12 5.1 11.6083 6.04167 10.825 6.825C10.0417 7.60833 9.1 8 8 8ZM8 6C8.55 6 9.02083 5.80417 9.4125 5.4125C9.80417 5.02083 10 4.55 10 4C10 3.45 9.80417 2.97917 9.4125 2.5875C9.02083 2.19583 8.55 2 8 2C7.45 2 6.97917 2.19583 6.5875 2.5875C6.19583 2.97917 6 3.45 6 4C6 4.55 6.19583 5.02083 6.5875 5.4125C6.97917 5.80417 7.45 6 8 6Z"
                            fill="#E8EAED" />
                    </svg>

                    <span class="ml-3 group-hover:text-[#127285] {{ Route::is('admin.registered-users') ? 'text-[#127285]' : 'text-white' }}">
                        Registered Users
                    </span>
                    <!-- Count element for approved users -->
                    <span id="approved-users-count" class="bg-red-500 text-white text-xs font-semibold px-1.5 py-0.5 mx-1 rounded-full ">
                        0 <!-- Default value until AJAX updates -->
                    </span>
                </a>
            </li>


        </ul>


    </div>
    <div class="py-5 w-full bg-[#127285]">
        <div class="">
            <div class="border-t border-white pt-6 px-4"></div>
        </div>
        <ul>
            <li>
                <a href="#0" class="flex items-center px-2 pl-6 py-4 text-base font-medium text-gray-900 
                        hover:bg-[#f9f9f9] duration-75 group">

                    <svg aria-hidden="true" class="w-6 h-6 transition duration-75" viewBox="0 0 20 20" fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M9.95 16C10.3 16 10.596 15.879 10.838 15.637C11.08 15.395 11.2007 15.0993 11.2 14.75C11.2 14.4 11.0793 14.104 10.838 13.862C10.5967 13.62 10.3007 13.4993 9.95 13.5C9.6 13.5 9.30433 13.621 9.063 13.863C8.82167 14.105 8.70067 14.4007 8.7 14.75C8.7 15.1 8.821 15.396 9.063 15.638C9.305 15.88 9.60067 16.0007 9.95 16ZM9.05 12.15H10.9C10.9 11.6 10.9627 11.1667 11.088 10.85C11.2133 10.5333 
                        11.5673 10.1 12.15 9.55C12.5833 9.11667 12.925 8.704 13.175 8.312C13.425 7.92 13.55 7.44933 13.55 6.9C13.55 5.96667 13.2083 5.25 12.525 4.75C11.8417 4.25 11.0333 4 10.1 4C9.15 4 8.379 4.25 7.787 4.75C7.195 5.25 6.78267 5.85 6.55 6.55L8.2 7.2C8.28333 6.9 8.471 6.575 8.763 6.225C9.055 5.875 9.50067 5.7 10.1 5.7C10.6333 5.7 11.0333 5.846 11.3 6.138C11.5667 6.43 11.7 6.75067 11.7 7.1C11.7 7.43333 
                        11.6 7.746 11.4 8.038C11.2 8.33 10.95 8.60067 10.65 8.85C9.91667 9.5 9.46667 9.99167 9.3 10.325C9.13333 10.6583 9.05 11.2667 9.05 12.15ZM10 20C8.61667 20 7.31667 19.7373 6.1 19.212C4.88333 18.6867 3.825 17.9743 2.925 17.075C2.025 16.175 1.31267 15.1167 0.788 13.9C0.263333 12.6833 0.000666667 11.3833 0 10C0 8.61667 0.262667 7.31667 0.788 6.1C1.31333 4.88333 2.02567 3.825 2.925 2.925C3.825 2.025 
                        4.88333 1.31267 6.1 0.788C7.31667 0.263333 8.61667 0.000666667 10 0C11.3833 0 12.6833 0.262667 13.9 0.788C15.1167 1.31333 16.175 2.02567 17.075 2.925C17.975 3.825 18.6877 4.88333 19.213 6.1C19.7383 7.31667 20.0007 8.61667 20 10C20 11.3833 19.7373 12.6833 19.212 13.9C18.6867 15.1167 17.9743 16.175 17.075 17.075C16.175 17.975 15.1167 18.6877 13.9 19.213C12.6833 19.7383 11.3833 20.0007 10 20ZM10 
                        18C12.2333 18 14.125 17.225 15.675 15.675C17.225 14.125 18 12.2333 18 10C18 7.76667 17.225 5.875 15.675 4.325C14.125 2.775 12.2333 2 10 2C7.76667 2 5.875 2.775 4.325 4.325C2.775 5.875 2 7.76667 2 10C2 12.2333 2.775 14.125 4.325 15.675C5.875 17.225 7.76667 18 10 18Z"
                            fill="white" class="group-hover:fill-[#127285]" />
                    </svg>


                    <span class="ml-3 text-white group-hover:text-[#127285]">Help</span>
                </a>
            </li>
        </ul>
        <ul class="pb-6">
            <li>
                <a href="#0" class="flex items-center px-2 pl-6 py-4 text-base font-medium text-gray-900 
                        hover:bg-[#f9f9f9] duration-75 group">
                    <svg aria-hidden="true" class="w-6 h-6 transition duration-75" viewBox="0 0 22 21" fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M11 13.439C11.7956 13.439 12.5587 13.1229 13.1213 12.5603C13.6839 11.9977 14 11.2346 14 10.439C14 9.64332 13.6839 8.88025 13.1213 8.31764C12.5587 7.75503 11.7956 7.43896 11 7.43896C10.2044 7.43896 9.44129 7.75503 8.87868 8.31764C8.31607 8.88025 8 9.64332 8 10.439C8 11.2346 8.31607 11.9977 8.87868 12.5603C9.44129 13.1229 10.2044 13.439 11 13.439Z"
                            stroke="white" class="group-hover:stroke-[#127285] active:stroke-[#127285]"
                            stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round" />
                        <path
                            d="M1 11.3189V9.5589C1 8.5189 1.85 7.6589 2.9 7.6589C4.71 7.6589 5.45 6.3789 4.54 4.8089C4.02 3.9089 4.33 2.7389 5.24 2.2189L6.97 1.2289C7.76 0.758901 8.78 1.0389 9.25 1.8289L9.36 2.0189C10.26 3.5889 11.74 3.5889 12.65 2.0189L12.76 1.8289C13.23 1.0389 14.25 0.758901 15.04 1.2289L16.77 2.2189C17.68 2.7389 17.99 3.9089 17.47 4.8089C16.56 6.3789 17.3 7.6589 19.11 7.6589C20.15 7.6589 21.01 8.5089 21.01 9.5589V11.3189C21.01 12.3589 20.16 13.2189 
                        19.11 13.2189C17.3 13.2189 16.56 14.4989 17.47 16.0689C17.99 16.9789 17.68 18.1389 16.77 18.6589L15.04 19.6489C14.25 20.1189 13.23 19.8389 12.76 19.0489L12.65 18.8589C11.75 17.2889 10.27 17.2889 9.36 18.8589L9.25 19.0489C8.78 19.8389 7.76 20.1189 6.97 19.6489L5.24 18.6589C4.8041 18.4079 4.48558 17.9942 4.35435 17.5087C4.22311 17.0231 4.28988 16.5053 4.54 16.0689C5.45 14.4989 4.71 13.2189 2.9 13.2189C1.85 13.2189 1 12.3589 1 11.3189Z"
                            stroke="white" stroke-width="1.5"
                            class="group-hover:stroke-[#127285] active:stroke-[#127285]" stroke-miterlimit="10"
                            stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span class="ml-3 text-white group-hover:text-[#127285]">Settings</span>
                </a>
            </li>
        </ul>

        <ul class="border-t border-white pt-5">
            <li>
                <div class="flex flex-wrap items-center gap-x-4 pl-2">
                    <img src="{{ asset('assets/images/user-pic-icon.png') }}" class="w-fit h-12" alt="chart-icon">
                    <div class="flex flex-col gap-y-1">
                        <span class="text-sm text-white">{{@$user->name}}</span>
                        <span class="text-sm text-white">{{@$user->email}}</span>
                    </div>
                </div>
            </li>
        </ul>
        <!-- Dropdown -->
        <div class="hidden z-50 my-4 text-base list-none bg-white rounded divide-y divide-gray-100 shadow"
            id="language-dropdown">
            <ul class="py-1" role="none">

            </ul>
        </div>
    </div>
</aside>

<script>
    document.addEventListener("DOMContentLoaded", function() {
        // Get the button that controls the dropdown
        const toggleButton = document.querySelector('[data-collapse-toggle="dropdown-sales"]');
        // Get the dropdown element
        const dropdownMenu = document.getElementById('dropdown-sales');

        // Add click event listener on the button
        // toggleButton.addEventListener('click', function() {
        //     // Toggle the "hidden" class on the dropdown menu
        //     dropdownMenu.classList.toggle('hidden');
        // });
    });
</script>

<script>
    $(document).ready(function() {
        // Function to fetch and display approved users count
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

        // Fetch count on initial page load
        updateApprovedUsersCount();

        // Refresh the count every 30 seconds to keep it updated
        setInterval(updateApprovedUsersCount, 30000); // 30 seconds
    });
</script>