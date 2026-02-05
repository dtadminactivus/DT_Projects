import axios from "axios";
import { getToken } from "./storage";
import { CONFIG } from "../config";

const AuthHttpClient = axios.create({
  baseURL: `${CONFIG.baseUrlAdmin}`,
});

AuthHttpClient.interceptors.request.use(
  (config) => {
    config.headers.Authorization = getToken();
    return config;
  },
  
  // eslint-disable-next-line no-console
  (error) => console.log(error)
);

export { AuthHttpClient };
