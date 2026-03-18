import { redirect, type Handle } from "@sveltejs/kit";

export const handle: Handle = async ({ event, resolve }) => {
    const token = event.cookies.get('refresh_token');
    const path = event.url.pathname;
    const isAuthRoute = path.startsWith('/login') || path.startsWith('/signup');
    const isProtectedRoute = path.startsWith('/dashboard') || path.startsWith('/tasks');

    // Redirect root to login so `/` never resolves to a 404 page
    if (path === '/') {
        throw redirect(302, '/login');
    }

    // Block protected pages when not authenticated
    if (!token && isProtectedRoute) {
        throw redirect(302, '/login');
    }

    // Prevent authenticated users from returning to auth pages
    if (token && isAuthRoute) {
        throw redirect(302, '/dashboard');
    }

    return resolve(event);
};