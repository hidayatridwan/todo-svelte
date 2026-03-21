import { redirect } from '@sveltejs/kit';
import type { UserProfileResponse } from '$lib/types/api.types';
import type { LayoutServerData, LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ fetch }): Promise<LayoutServerData> => {
    const response = await fetch('/api/auth/me');

    if (!response.ok) {
        throw redirect(303, '/login');
    }

    const payload = (await response.json()) as UserProfileResponse;

    return {
        user: {
            full_name: payload.data.full_name,
            email: payload.data.email,
            avatar: '/avatars/shadcn.jpg'
        }
    };
};