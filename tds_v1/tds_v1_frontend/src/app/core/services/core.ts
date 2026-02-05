import { handleError } from "../helpers/HandleError";
import { handleResponse } from "../helpers/HanldeResponse";
import { AuthHttpClient } from "../helpers/HttpClient"

export function uploadSingleFileApi(files: FormData) {
  const headers = {
    contentType: "multipart/form-data"
  }
  return AuthHttpClient
    .post("/core/upload", files, { headers })
    .then(handleResponse)
    .catch(handleError)
}

export function uploadfilesApi(files: FormData) {
  const headers = {
    contentType: "multipart/form-data"
  }
  return AuthHttpClient
    .post("/core/uploadFiles", files, { headers })
    .then(handleResponse)
    .catch(handleError)
}
