<nav class="bg-white max-sm:bg-[#127285] border-b border-gray-200 shadow-[rgba(0,0,0,0.05)_0px_6px_24px_0px,rgba(0,0,0,0.08)_0px_0px_0px_1px] px-4 py-2.5 fixed left-0 right-0 top-0 z-50">
    <div class="flex flex-wrap justify-between items-center">
        <div class="flex justify-start items-center">
            <button
                data-drawer-target="drawer-navigation"
                data-drawer-toggle="drawer-navigation"
                aria-controls="drawer-navigation"
                onclick="toggleDrawer()"
                class="p-2 mr-2 text-white rounded-lg cursor-pointer md:hidden hover:text-gray-900 hover:bg-gray-100 focus:bg-gray-100 focus:ring-2 focus:ring-gray-100">
                <svg
                    aria-hidden="true"
                    class="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                        fill-rule="evenodd"
                        d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                        clip-rule="evenodd"></path>
                </svg>
                <svg
                    aria-hidden="true"
                    class="hidden w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                        fill-rule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                        clip-rule="evenodd"></path>
                </svg>
                <span class="sr-only">Toggle sidebar</span>
            </button>
            <a href="#0" class="flex items-center justify-between mr-4">
                <img src="{{ asset('assets/images/activus-logo4.png') }}" class="w-fit h-12 hidden md:block" alt="activus-logo">
                <img src="{{ asset('assets/images/activus-logo3.png') }}" class="w-fit h-12 hidden max-sm:block" alt="activus-mobile-logo">
                <!-- <span class="self-center text-2xl font-semibold whitespace-nowrap">Demo</span> -->
            </a>
        </div>

        <div class="flex items-center lg:order-2">

            <!-- Notifications -->
            <button
            id="notification-btn"
                type="button"
                data-dropdown-toggle="notification-dropdown"
                class="relative p-2 mr-1 text-gray-500 max-sm:text-white rounded-lg hover:text-gray-900 hover:bg-gray-100 focus:ring-4 focus:ring-gray-300">
                <span class="sr-only">View notifications</span>
                <!-- Bell icon -->
                <svg
                    aria-hidden="true"
                    class="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                        d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"></path>
                </svg>
                <!-- Notification count badge -->
                <!-- <span id="notification-count" class="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-semibold px-1.5 py-0.5 rounded-full">0</span> -->

                @if(Auth::user() && Auth::user()->role == 1)
        <span id="notification-count-role-1" class="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-semibold px-1.5 py-0.5 rounded-full">0</span>
    @elseif(Auth::user() && Auth::user()->role !== 1)
        <span id="notification-count-role-2" class="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-semibold px-1.5 py-0.5 rounded-full">0</span>
    @endif
            </button>
           
<!-- Dropdown Menu -->
<div id="notification-dropdown" class="hidden overflow-hidden z-50 my-4 max-w-sm text-base list-none bg-white divide-y divide-gray-100 shadow-lg rounded-xl absolute top-12 right-0">
    <div class="block py-2 px-4 text-base font-medium text-center text-gray-700 bg-gray-50">
        Notifications
    </div>
    <div>
        <a href="#" id="notification-link" class="flex py-3 px-4 border-b hover:bg-gray-100">
            <div class="flex-shrink-0">
                <img class="w-11 h-11 rounded-full" src="https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/bonnie-green.png" alt="Bonnie Green avatar" />
                <div class="flex absolute justify-center items-center ml-6 -mt-5 w-5 h-5 rounded-full border border-white bg-primary-700">
                    <svg aria-hidden="true" class="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path d="M8.707 7.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l2-2a1 1 0 00-1.414-1.414L11 7.586V3a1 1 0 10-2 0v4.586l-.293-.293z"></path>
                        <path d="M3 5a2 2 0 012-2h1a1 1 0 010 2H5v7h2l1 2h4l1-2h2V5h-1a1 1 0 110-2h1a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5z"></path>
                    </svg>
                </div>
            </div>
            <div class="pl-3 w-full">
                <div class="text-gray-500 font-normal text-sm mb-1.5">New message: Request for new applications</div>
            </div>
        </a>
    </div>
</div>


            <button
                type="button"
                class="flex mx-3 text-sm bg-gray-800 rounded-full md:mr-0 focus:ring-4 focus:ring-gray-300"
                id="user-menu-button"
                aria-expanded="false"
                data-dropdown-toggle="dropdown">
                <span class="sr-only">Open user menu</span>
                <img
                    class="w-8 h-8 rounded-full"
                    src="https://flowbite.s3.amazonaws.com/blocks/marketing-ui/avatars/michael-gough.png"
                    alt="user photo" />
            </button>
            <!-- Dropdown menu -->
            <div
                class="hidden z-50 my-4 w-56 text-base list-none bg-white divide-y divide-gray-100 shadow rounded-xl absolute top-12 right-0"
                id="dropdown">
                <div class="py-3 px-4">
                    <span
                        class="block text-sm font-semibold text-gray-900">{{@$user->name}}</span>
                    <span
                        class="block text-sm text-gray-900 truncate">{{@$user->email}}</span>
                </div>
                <ul
                    class="py-1 text-gray-700"
                    aria-labelledby="dropdown">
                    <li>
                        <a
                            href="#"
                            class="block py-2 px-4 text-sm hover:bg-gray-100">My profile</a>
                    </li>
                    <li>
                        <a
                            href="#"
                            class="block py-2 px-4 text-sm hover:bg-gray-100">Account settings</a>
                    </li>
                </ul>

                <ul
                    class="py-1 text-gray-700"
                    aria-labelledby="dropdown">
                    <li>
                        <a
                            href="{{ route('admin.logout') }}"
                            class="block py-2 px-4 text-sm hover:bg-gray-100">Sign out</a>
                    </li>
                </ul>
            </div>

        </div>
    </div>
</nav>

<!-- Overlay to detect outside clicks -->
<div id="drawer-overlay" class="hidden fixed inset-0 bg-black bg-opacity-50 z-30"></div>


<script>
    document.addEventListener("DOMContentLoaded", function() {
        // Get the button and the dropdown
        const notificationToggle = document.querySelector('[data-dropdown-toggle="notification-dropdown"]');
        const notificationDropdown = document.getElementById('notification-dropdown');

        // Add event listener to the button to toggle the dropdown
        notificationToggle.addEventListener('click', function() {
            // Toggle the "hidden" class to show/hide the dropdown
            notificationDropdown.classList.toggle('hidden');
        });

        // Optional: Close the dropdown if you click outside of it
        document.addEventListener('click', function(event) {
            if (!notificationToggle.contains(event.target) && !notificationDropdown.contains(event.target)) {
                notificationDropdown.classList.add('hidden');
            }
        });
    });

    document.addEventListener("DOMContentLoaded", function() {
        // Get the button and the dropdown
        const userMenuButton = document.getElementById('user-menu-button');
        const userMenuDropdown = document.getElementById('dropdown');

        // Add event listener to the button to toggle the dropdown
        userMenuButton.addEventListener('click', function() {
            // Toggle the "hidden" class to show/hide the dropdown
            userMenuDropdown.classList.toggle('hidden');
        });

        // Optional: Close the dropdown if you click outside of it
        document.addEventListener('click', function(event) {
            if (!userMenuButton.contains(event.target) && !userMenuDropdown.contains(event.target)) {
                userMenuDropdown.classList.add('hidden');
            }
        });
    });

    function toggleDrawer() {
        const drawer = document.getElementById('drawer-navigation');
        const overlay = document.getElementById('drawer-overlay');

        // Toggle classes for drawer visibility
        drawer.classList.toggle('-translate-x-full');
        drawer.classList.toggle('translate-x-0');

        // Toggle the overlay visibility
        if (drawer.classList.contains('translate-x-0')) {
            overlay.classList.remove('hidden');
        } else {
            overlay.classList.add('hidden');
        }
    }

    // Close drawer if clicked outside
    document.getElementById('drawer-overlay').addEventListener('click', function() {
        const drawer = document.getElementById('drawer-navigation');
        const overlay = document.getElementById('drawer-overlay');

        // Ensure the drawer is visible before closing it
        if (drawer.classList.contains('translate-x-0')) {
            drawer.classList.add('-translate-x-full');
            drawer.classList.remove('translate-x-0');
            overlay.classList.add('hidden');
        }
    });

    async function updateNotificationCount() {
        try {
            const response = await fetch("{{ route('notification.count') }}");
            const data = await response.json();

            // Check if data is valid and contains both counts
            if (data) {
                // Get the notification counts
                const notificationCountRole1 = data.notifyCount; // Count for role 1
                const notificationCountRole2 = data.notifyCount2; // Count for role 2

                // Get the user's role
                const userRole = {{ Auth::user()->role }}; // Fetch the role directly

                // Update the notification count in the appropriate badge
                if (userRole === 1) {
                    const badgeRole1 = document.getElementById("notification-count-role-1");
                    if (badgeRole1) {
                        badgeRole1.innerText = notificationCountRole1;
                    }
                } else if (userRole === 2 || userRole === 3) {
                    const badgeRole2 = document.getElementById("notification-count-role-2");
                    if (badgeRole2) {
                        badgeRole2.innerText = notificationCountRole2;
                    }
                }
            }
        } catch (error) {
            console.error("Error fetching notification count:", error);
        }
    }

    // Initial call to update the count
    updateNotificationCount();

    // Set interval to update every 30 seconds
    setInterval(updateNotificationCount, 5000);
</script>

<script>
    $(document).ready(function() {
        // Open the dropdown when the notification button is clicked
        $('#notification-btn').on('click', function() {
            $('#notification-dropdown').toggleClass('');
        });

        // Redirect based on the role when the notification link is clicked
        $('#notification-link').on('click', function(e) {
            e.preventDefault(); // Prevent the default link behavior

            @if(Auth::user() && Auth::user()->role == 1)
                window.location.href = "{{ route('admin.pending-applications') }}";
            @else
                window.location.href = "{{ route('admin.applications-two') }}";
            @endif
        });
    });
</script>
