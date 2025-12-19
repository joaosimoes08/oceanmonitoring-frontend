import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value));
                    response = NextResponse.next({
                        request,
                    });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options)
                    );
                },
            },
        }
    );

    const {
        data: { user },
    } = await supabase.auth.getUser();

    // Protect routes logic
    if (!user && request.nextUrl.pathname !== "/login" && !request.nextUrl.pathname.startsWith("/auth")) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    if (user) {
        // If user is authenticated but does NOT have the operator role
        if (user.role !== 'operator' && request.nextUrl.pathname !== "/login") {
            // Sign out might be needed here to clear the session on the client side, 
            // but middleware can't easily force client-side signout. 
            // We redirect to login. Ideally, we should show a message.
            // For now, simple redirect.
            return NextResponse.redirect(new URL("/login?error=unauthorized_role", request.url));
        }

        // If user is authenticated AND has the operator role, and tries to visit login
        if (user.role === 'operator' && request.nextUrl.pathname === "/login") {
            return NextResponse.redirect(new URL("/", request.url));
        }
    }

    return response;
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
