// Formspree endpoint for inline Deskix Cloud early access waitlist submissions.
export const WAITLIST_ENDPOINT = 'https://formspree.io/f/myejldky';

export const GITHUB_URL = 'https://github.com/deskix/deskix';
export const WEBSITE_URL = 'https://deskix.dev';
export const CONTACT_EMAIL = 'hello@deskix.dev';
export const X_URL = 'https://x.com/deskixdev';
export const LICENSE_URL = 'https://github.com/deskix/deskix/blob/main/LICENSE';

// Drop real captures into static/media/ (e.g. fleet.png, rollback.webm) and set paths below.
export const CONSOLE_MEDIA: {
	fleetImage: string | null;
	rollbackVideo: string | null;
} = {
	fleetImage: null,
	rollbackVideo: null
};
