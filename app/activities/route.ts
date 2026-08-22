export function GET(request: Request) {
  return Response.redirect(new URL("/exercises", request.url), 308);
}
