export default class HttpError extends Error {
  constructor(message, status = 500, customError) {
    super(message);
    this.statusCode = status;
    this.customError = customError;
  }
}
