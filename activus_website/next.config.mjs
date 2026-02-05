/** @type {import('next').NextConfig} */
const nextConfig = {
    async headers() {
        return [
            {
                source: '/(.*)', // Apply headers to all routes
                headers: [
                    {
                        key: 'Access-Control-Allow-Origin',
                        value: 'https://activusdesignbuild.in', // Allow your domain or specific origins
                    },
                    {
                        key: 'Access-Control-Allow-Methods',
                        value: 'GET, POST, OPTIONS', // Allow methods you need
                    },
                    {
                        key: 'Access-Control-Allow-Headers',
                        value: 'X-CSRF-Token, Content-Type, Authorization', // Allow specific headers
                    },
                    {
                        key: 'Access-Control-Allow-Credentials',
                        value: 'true', // Include credentials (cookies, HTTP authentication)
                    },
                ],
            },
        ];
    },
};

export default nextConfig;
