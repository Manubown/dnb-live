// Auth.js v5 middleware.
// For step 1 we don't gate any routes — the scaffold renders sample data publicly
// so the design is visible immediately. In step 2 we'll wire `auth()` into this
// to require sign-in for /, /events/*, /history, etc.
//
// Pattern to enable later:
//
//   import { auth } from "@/auth";
//   export default auth((req) => {
//     if (!req.auth && req.nextUrl.pathname !== "/sign-in") {
//       const url = req.nextUrl.clone();
//       url.pathname = "/sign-in";
//       return Response.redirect(url);
//     }
//   });

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};

export default function middleware() {
  return;
}
