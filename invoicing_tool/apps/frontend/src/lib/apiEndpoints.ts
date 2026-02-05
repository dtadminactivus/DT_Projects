const API_ENDPOINTS = {
    API_BASE_URL: process.env.NEXT_PUBLIC_SERVER_URL,
    AUTH: {
      LOGIN: "/auth/login",
      SIGNUP: "/auth/signup",
      OTP_VERIFY: "/auth/verify-otp",
      INVITE: "/auth/invite-user",
    },
    USERS: {
      BASE: "/users",
      PERSON: "/users/person",
      VENDOR: "/users/vendors",
      UPDATE_PROFILE: "/users/",
    },
    BILLS: {
      BASE: "/invoices",
      INVENTORY: "/invoices/inventory",
    }
  };
  
  export default API_ENDPOINTS;