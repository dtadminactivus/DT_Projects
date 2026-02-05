<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
    <link rel="icon" type="image/png" href="assets/img/favicon.ico">
    {{-- <link rel="apple-touch-icon" sizes="180x180" href="assets/img/apple-touch-icon.png">
    <link rel="icon" type="image/png" sizes="32x32" href="assets/img/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="assets/img/favicon-16x16.png"> --}}
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>

    </title>


    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet">

    <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>

    <!-- Styles Files -->
    @vite(['resources/css/app.css', 'resources/js/app.js'])

</head>

<body class="body-layout">

    <div class="max-h-full h-full">
        <!-- Sidebar (Visible based on Role) -->
        @if(Auth::user() && Auth::user()->role == 1) <!-- Only show for Clients -->
        @include('admin.includes.sidebar')
        @else
        @include('admin.includes.sidebar-two')
        @endif
    </div>

    <div class="max-h-full h-full">
        @include('admin.includes.header')
    </div>

    <main class="p-4 md:ml-56 max-h-screen pt-20">
        @yield('main-content')
    </main>


</body>

</html>