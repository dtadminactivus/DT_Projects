import { handleError } from "../helpers/HandleError";
import { handleResponse } from "../helpers/HanldeResponse";
import { AuthHttpClient } from "../helpers/HttpClient";

export default function getEmployeeDesignationsApi() {
  return AuthHttpClient.get('/employee/getEmployeeDesignations')
  .then(handleResponse)
  .catch(handleError)
}

