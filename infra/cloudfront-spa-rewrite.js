function handler(event) {
  var request = event.request;
  var uri = request.uri;

  // Never rewrite API or health paths; let them hit the ALB origin as-is.
  if (uri.indexOf("/api/") === 0 || uri === "/health") {
    return request;
  }

  // If the URI has no file extension, rewrite to /index.html for React Router SPA routing.
  if (uri === "/" || uri.indexOf(".") === -1) {
    request.uri = "/index.html";
  }

  return request;
}
