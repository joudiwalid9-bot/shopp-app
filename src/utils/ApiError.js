// Error carrying an HTTP status code, thrown from the service layer and
// translated into a response by the central error handler.
class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

module.exports = ApiError;
