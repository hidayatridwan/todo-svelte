import { redirect, type Handle } from "@sveltejs/kit";

export const handle: Handle = async ({ event, resolve }) => {
    const token = event.cookies.get('refresh_token');
    const routeId = event.route.id ?? '';

    const isAuthRoute = routeId.includes('(auth)');
    const isProtectedRoute = routeId.includes('(protected)');

    // root redirect
    if (event.url.pathname === '/') {
        throw redirect(302, '/login');
    }

    // sudah login, jangan ke auth
    if (token && isAuthRoute) {
        throw redirect(302, '/dashboard');
    }

    // belum login, jangan ke protected
    if (!token && isProtectedRoute) {
        throw redirect(302, '/login');
    }

    return resolve(event);
};