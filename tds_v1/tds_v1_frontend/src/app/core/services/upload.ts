import { handleError } from "../helpers/HandleError";
import { handleResponse } from "../helpers/HanldeResponse";
import { AuthHttpClient } from "../helpers/HttpClient";


export default function upload(files:FormData) {
  return AuthHttpClient
  .post("/core/upload",files)
  .then(handleResponse)
  .catch(handleError)
}