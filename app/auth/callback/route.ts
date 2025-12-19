import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get("code");
    const next = searchParams.get("next") ?? "/";

    if (code) {
        console.log("Auth Callback: Processing code...", code.substring(0, 5) + "...");
        const cookieStore = await cookies();
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_KEY!,
            {
                cookies: {
                    getAll() {
                        return cookieStore.getAll();
                    },
                    setAll(cookiesToSet) {
                        console.log("Auth Callback: Setting cookies:", cookiesToSet.map(c => c.name));
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        );
                    },
                },
            }
        );

        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) {
            console.log("Auth callback success: Session established");

            const { data: { user } } = await supabase.auth.getUser();

            const name = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0];

            // Pass welcome flag and name to the destination
            const redirectUrl = new URL(next, origin);
            redirectUrl.searchParams.set("welcome", "true");
            if (name) redirectUrl.searchParams.set("username", name);

            return NextResponse.redirect(redirectUrl);
        } else {
            console.error("Auth callback error during exchange:", error);
        }
    } else {
        console.log("Auth Callback: No code found in params");
    }

    // Return the user to an error page with instructions
    return NextResponse.redirect(`${origin}/login?error=Could not authenticate user`);
}
