import { NextRequest, NextResponse } from "next/server";
import { TOKEN_COOKIE, tokenCookieOptions } from "@/features/auth/session";
import { laravelFetch } from "@/lib/api/laravel";

type Context = { params: Promise<{ action: string }> };

export async function GET(request: NextRequest, context: Context) {
  const { action } = await context.params;

  if (action !== "me") {
    return NextResponse.json(
      { success: false, message: "Not found." },
      { status: 404 },
    );
  }

  return forwardAuth("GET", "/auth/me", undefined, request.signal);
}

export async function POST(request: NextRequest, context: Context) {
  const { action } = await context.params;

  if (
    !["login", "register", "verify-otp", "resend-otp", "logout"].includes(
      action,
    )
  ) {
    return NextResponse.json(
      { success: false, message: "Not found." },
      { status: 404 },
    );
  }

  const body = action === "logout" ? undefined : await request.text();
  const response = await forwardAuth(
    action === "logout" ? "POST" : "POST",
    `/auth/${action}`,
    body,
  );

  if (action === "logout") {
    const outgoing = new NextResponse(await response.text(), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
    outgoing.cookies.set(TOKEN_COOKIE, "", {
      ...tokenCookieOptions,
      maxAge: 0,
    });
    return outgoing;
  }

  const payload = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: Record<string, unknown> | null;
    errors?: Record<string, string[]>;
  };
  const data = payload.data ? { ...payload.data } : null;
  const token = action === "verify-otp" ? data?.token : undefined;
  if (data && "token" in data) {
    delete data.token;
  }

  const outgoing = NextResponse.json(
    {
      success: payload.success ?? false,
      message: payload.message ?? "Request failed.",
      data,
      errors: payload.errors,
    },
    { status: response.status },
  );

  if (response.ok && payload.success && typeof token === "string") {
    outgoing.cookies.set(TOKEN_COOKIE, token, tokenCookieOptions);
  }

  return outgoing;
}

async function forwardAuth(
  method: string,
  path: string,
  body?: string,
  signal?: AbortSignal,
) {
  const headers = new Headers();

  if (body) {
    headers.set("Content-Type", "application/json");
  }

  try {
    const response = await laravelFetch(path, {
      method,
      headers,
      body,
      signal,
    });
    const payload = await response.text();

    return new NextResponse(payload, {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Network error. The API could not be reached.",
      },
      { status: 503 },
    );
  }
}
