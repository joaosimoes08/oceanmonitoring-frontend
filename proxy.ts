import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import { Roles } from "@/types/globals";

// Replicating the logic requested by the user
const checkRoleInMiddleware = (sessionClaims: any, role: Roles) => {
  return sessionClaims?.metadata?.role === role;
};

const isPublicRoute = createRouteMatcher(["/login(.*)"]);

const clerkHandler = clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    const authObj = await auth();

    // Check if user is authenticated at all
    if (!authObj.userId) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Check if user has the operator role
    const isOperator = checkRoleInMiddleware(authObj.sessionClaims, "operator");
    if (!isOperator) {
      return NextResponse.redirect(
        new URL("/login?error=unauthorized_role", request.url)
      );
    }
  }
});

export async function proxy(request: NextRequest, event: any) {
  return clerkHandler(request, event);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images and assets
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    "/(api|trpc)(.*)",
  ],
};
