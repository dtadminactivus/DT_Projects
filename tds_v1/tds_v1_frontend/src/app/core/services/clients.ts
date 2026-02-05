import { handleError } from "../helpers/HandleError";
import { handleResponse } from "../helpers/HanldeResponse";
import { AuthHttpClient } from "../helpers/HttpClient";

export default function onGetClientsApi() {
  return AuthHttpClient.get("/client/getClients")
    .then(handleResponse)
    .catch(handleError)
}