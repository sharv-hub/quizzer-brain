import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const { searchParams } = requestUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const next = searchParams.get("next") ?? "/";
  const requestedDestination = new URL(next, requestUrl);
  const destination =
    requestedDestination.origin === requestUrl.origin
      ? requestedDestination
      : new URL("/", requestUrl);
  const loginDestination = new URL("/auth?mode=login", requestUrl);
  const cookieUpdates: { name: string; value: string; options: CookieOptions }[] = [];
  let authenticated = false;
  let failureMessage = "Missing authorization code or token hash.";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    failureMessage = "Missing Supabase environment configuration for auth callback.";
    console.error(failureMessage);
  } else if (code || (tokenHash && type)) {
    try {
      const supabase = createServerClient(
        supabaseUrl,
        supabaseKey,
        {
          cookies: {
            getAll() {
              return request.cookies.getAll();
            },
            setAll(cookiesToSet) {
              cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
              cookieUpdates.push(...cookiesToSet);
            },
          },
        }
      );

      const { error } = code
        ? await supabase.auth.exchangeCodeForSession(code)
        : await supabase.auth.verifyOtp({
            token_hash: tokenHash!,
            type: type!,
          });

      if (error) {
        failureMessage = error.message;
        console.error("Supabase auth callback verification failed:", failureMessage);
      } else {
        authenticated = true;
      }
    } catch (error) {
      failureMessage =
        error instanceof Error ? error.message : "Unexpected auth callback failure.";
      console.error("Supabase auth callback failed:", failureMessage);
    }
  } else {
    failureMessage = "Missing authorization code or token hash and type.";
    console.error(failureMessage);
  }

  if (!authenticated) {
    loginDestination.searchParams.set("error", "confirm_failed");
    loginDestination.searchParams.set("message", failureMessage);
  }

  const response = NextResponse.redirect(authenticated ? destination : loginDestination);
  cookieUpdates.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  return response;
}
