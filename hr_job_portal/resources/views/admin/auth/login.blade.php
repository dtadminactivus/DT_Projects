<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Demo Admin Login</title>

    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">

    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>

    <!-- Styles Files -->
    @vite(['resources/css/app.css'])
</head>

<body>
    <div class="flex h-screen">
        <div class="w-full bg-[#e7f1f3] flex flex-col items-center justify-center max-sm:hidden">
            <img src="{{ asset('assets/images/admin-login-img.png') }}" class="h-5/6 w-fit" alt="admin-login-img">
        </div>
        <div class="w-full flex flex-col justify-center items-center p-4">
            <form class="flex flex-col w-full max-w-sm gap-y-12" method="POST" action="{{ route('admin.login.submit') }}">
                @csrf
                <div>
                    <h1 class="text-4xl font-semibold text-[#127285] text-center">Demo</h1>
                </div>
                <div class="flex flex-col gap-y-8">
                    <div class="flex flex-col gap-y-2">
                        <label for="email" class="text-base font-medium text-[#191D23]">Email Address</label>
                        <input type="text" name="email" class="p-2 text-[#999DA3] border border-[#4B5768] rounded-md bg-transparent focus:ring focus:ring-blue-200 focus:outline-none">
                    </div>
                    <div class="flex flex-col gap-y-2">
                        <div class="flex justify-between items-center">
                            <label for="password" class="text-base font-medium text-[#191D23]">Password</label>
                            <a href="#0" class="text-xs text-[#127285]">Forgot Password?</a>
                        </div>
                        <div class="relative">
                            <input type="password" name="password" id="password" class="w-full p-2 pr-9 text-[#999DA3] border border-[#4B5768] rounded-md bg-transparent focus:ring focus:ring-blue-200 focus:outline-none" placeholder="Enter your password">
                            <button type="button" id="togglePassword" class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-700">
                                <svg id="eyeOpen" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.478 0-8.268-2.943-9.542-7z" />
                                </svg>
                                <!-- Closed eye from uploaded SVG file -->
                                <svg id="eyeClosed" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 hidden" viewBox="0 0 24 24" fill="none">
                                    <path d="M2 2L22 22" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                    <path d="M6.71277 6.7226C3.66479 8.79527 2 12 2 12C2 12 5.63636 19 12 19C14.0503 19 15.8174 18.2734 17.2711 17.2884M11 5.05822C11.3254 5.02013 11.6588 5 12 5C18.3636 5 22 12 22 12C22 12 19.0919 16.8906 15 18.5M9.84853 9.84853C9.30874 10.4676 9 11.2022 9 12C9 13.6569 10.3431 15 12 15C12.7978 15 13.5324 14.6913 14.1515 14.1515" stroke="#000000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div class="flex flex-col gap-y-2">
                        <div class="checkbox-wrapper-4">
                            <input class="inp-cbx" id="morning" type="checkbox" />
                            <label class="cbx" for="morning"><span>
                                    <svg width="12px" height="10px">
                                        <use xlink:href="#check-4"></use>
                                    </svg></span><span>Keep me signed in</span></label>
                            <svg class="inline-svg">
                                <symbol id="check-4" viewbox="0 0 12 10">
                                    <polyline points="1.5 6 4.5 9 10.5 1"></polyline>
                                </symbol>
                            </svg>
                        </div>
                        <button class="w-full p-3 text-base font-semibold text-white bg-[#127285] border border-[#127285] rounded-md hover:text-[#127285] hover:bg-transparent transition-all ease-in-out duration-200" type="submit">Login</button>
                    </div>
                </div>
            </form>
        </div>
    </div>
    @if($errors->any())
    <div>
        <ul>
            @foreach($errors->all() as $error)
            <li>{{ $error }}</li>
            @endforeach
        </ul>
    </div>
    @endif

    <script>
        const password = document.getElementById('password');
        const togglePassword = document.getElementById('togglePassword');
        const eyeOpen = document.getElementById('eyeOpen');
        const eyeClosed = document.getElementById('eyeClosed');

        togglePassword.addEventListener('click', function() {
            // Toggle password visibility
            const type = password.getAttribute('type') === 'password' ? 'text' : 'password';
            password.setAttribute('type', type);

            // Toggle the eye icons
            eyeOpen.classList.toggle('hidden');
            eyeClosed.classList.toggle('hidden');
        });
    </script>

</body>

</html>