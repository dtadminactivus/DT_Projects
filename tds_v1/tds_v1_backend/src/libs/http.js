export class HttpResponse {
  constructor(message, status = 200, headers = {}) {
    this.message = message;
    this.status = status;
    this.headers = headers;
  }
}
