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
      UPDATE_PROFILE: "/users/",
    },
    DOCUMENTS: {
      BASE: "/documents",
    },
    LOGS: {
      BASE: "/logs",
      USER_LOGS: "/logs/user",
      DOCUMENT_LOGS: "/logs/document",
    }
  };
  
  export default API_ENDPOINTS;