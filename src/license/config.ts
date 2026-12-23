/**
 * Public origin of the EYED site. The extension calls only this origin for
 * license activation. No payment secret belongs here.
 *
 * Change this to the production https origin and rebuild before publishing.
 */
export const LICENSE_API_ORIGIN = 'https://eyed.pripple.app'

/** Re-check a key with the license server this often. Ticker detection never waits on this. */
export const REVALIDATE_MS = 3 * 24 * 60 * 60 * 1000

/**
 * After a successful check, keep the extension usable this long if the license
 * server cannot be reached. A revoked key still locks as soon as the license server answers.
 */
export const GRACE_MS = 7 * 24 * 60 * 60 * 1000
