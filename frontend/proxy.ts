import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default function proxy(request: NextRequest) {
    const host = request.headers.get('host') || '';
    const pathname = request.nextUrl.pathname;

    // 1. Bypass Next.js internal routes, static files, videos, and APIs
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/static') ||
        pathname.startsWith('/favicon.ico') ||
        pathname.startsWith('/api') ||
        pathname.startsWith('/sanctum') ||
        pathname.startsWith('/storage') ||
        pathname.startsWith('/sso') ||
        pathname.startsWith('/videos')
    ) {
        return NextResponse.next();
    }

    // 2. Parse subdomain from host (e.g. acme.opspilot.test:3000 -> acme)
    const hostname = host.split(':')[0];
    const parts = hostname.split('.');
    const isSingleDomainHost =
        (hostname.endsWith('.vercel.app') && parts.length === 3) ||
        process.env.NEXT_PUBLIC_USE_PROXY === 'true';

    let subdomain = '';
    if (hostname.endsWith('.sslip.io')) {
        // e.g. platform.100.58.183.34.sslip.io
        if (parts.length > 6) {
            subdomain = parts[0].toLowerCase();
        }
    } else if (hostname.endsWith('.vercel.app')) {
        if (parts.length > 3) {
            subdomain = parts[0].toLowerCase();
        }
    } else if (parts.length > 2) {
        subdomain = parts[0].toLowerCase();
    }

    // 3. Single-domain hosting (e.g. *.vercel.app without wildcard subdomains)
    if (isSingleDomainHost && !subdomain) {
        if (pathname === '/' || pathname.startsWith('/platform') || pathname.startsWith('/tenant')) {
            return NextResponse.next();
        }
        return NextResponse.rewrite(new URL(`/tenant${pathname}`, request.url));
    }

    // 4. Redirect naked root domain to subdomains when accessing auth routes
    if (!subdomain) {
        const protocol = request.nextUrl.protocol || 'http:';
        if (pathname.startsWith('/platform')) {
            return NextResponse.redirect(`${protocol}//platform.${host}${pathname}`);
        }
        if (pathname === '/login' || pathname.startsWith('/tenant')) {
            const targetPath = pathname.startsWith('/tenant') ? pathname : '/login';
            return NextResponse.redirect(`${protocol}//acme.${host}${targetPath}`);
        }
    }

    // 4. Platform routes (subdomain === 'platform')
    if (subdomain === 'platform') {
        if (pathname.startsWith('/platform')) {
            return NextResponse.next();
        }
        return NextResponse.rewrite(new URL(`/platform${pathname}`, request.url));
    }

    // 5. Tenant routes (e.g. acme.opspilot.test or acme.100.58.183.34.sslip.io)
    if (subdomain && !['www', 'app'].includes(subdomain)) {
        if (pathname.startsWith('/tenant')) {
            return NextResponse.next();
        }
        return NextResponse.rewrite(new URL(`/tenant${pathname}`, request.url));
    }

    // 6. Root domain / marketing landing page
    if (pathname === '/') {
        return NextResponse.next();
    }

    return NextResponse.next();
}
