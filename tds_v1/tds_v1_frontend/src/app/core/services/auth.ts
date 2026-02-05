import { handleError } from "../helpers/HandleError";
import { handleResponse } from "../helpers/HanldeResponse";
import { AuthHttpClient } from "../helpers/HttpClient";

export function onUserLoginApi(data: any,) {
  return AuthHttpClient.post('/auth/userLogin', data)
    .then(handleResponse)
    .catch(handleError)
}

export function onGetUserRolesApi() {
  return AuthHttpClient.get('/user/getUserRoles')
    .then(handleResponse)
    .catch(handleError)
}

export function onValidateOtpApi(data: any) {
  return AuthHttpClient.post('/auth/validateOtp', data)
    .then(handleResponse)
    .catch(handleError)
}