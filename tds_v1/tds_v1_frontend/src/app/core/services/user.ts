import { handleError } from "../helpers/HandleError";
import { handleResponse } from "../helpers/HanldeResponse";
import { AuthHttpClient } from "../helpers/HttpClient";

export function onGetCountryCodesApi() {
  return AuthHttpClient.get('/user/getCountryCodes')
    .then(handleResponse)
    .catch(handleError)
}

export function onaddUserApi(data:any) {
  return AuthHttpClient.post('/user/addUser', data)
    .then(handleResponse)
    .catch(handleError)
}

