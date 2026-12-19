/* Shared data-shape contracts for Organizer, Studio, Worker and quality tests.
   This file is type-only: it exports no runtime values. Import types with
   `@param {import('.../studio/shared/contracts.js').SignupEntry} entry`. */

/** @typedef {'01-ip-only'|'02-scrapbook'|'03-creator-market'|'04-creator-catalogue'|'05-live-poster'|'06-band-live'|'07-tea-party'|'08-birthday'} OfficialTemplateId */

/**
 * The editable project document kept by the organizer and Studio.
 * Only the fields shared by the publishing and export paths are listed here;
 * template-specific keys remain open.
 * @typedef {{
 *   templateId?: string,
 *   eventName?: string,
 *   tagline?: string,
 *   date?: string,
 *   location?: string,
 *   theme?: string,
 *   heroImage?: string,
 *   mobileHeroImage?: string,
 *   heroTitleColor?: string,
 *   heroTitleAccentColor?: string,
 *   visitorSiteUrl?: string,
 *   paletteColor?: string,
 *   booths?: Array<Record<string, any>>,
 *   guests?: Array<Record<string, any>>,
 *   tickets?: Array<Record<string, any>>,
 *   participation?: Array<Record<string, any>>,
 *   schedule?: Array<Record<string, any>>,
 *   modules?: Record<string, boolean>
 * }} ProjectState
 */

/**
 * Snapshot written together with a successful publication.
 * @typedef {{
 *   published_at: string | null,
 *   published_config_json: string | null,
 *   publishedAt?: string | null
 * }} PublishedSnapshot
 */

/**
 * A published site row returned by the Worker.
 * `paused` means the project is in the recycle bin (or its site was unpublished);
 * `inactive` is the long-idle state. Neither is equivalent to "has history".
 * @typedef {{
 *   id: string,
 *   project_id?: string,
 *   slug: string,
 *   title: string,
 *   size_bytes: number,
 *   status: 'active' | 'paused' | 'inactive',
 *   last_viewed_at?: string | null,
 *   updated_at?: string,
 *   created_at?: string,
 *   url?: string
 * }} SiteRecord
 */

/** @typedef {{key: string, label: string, required: boolean, long: boolean}} SignupField */
/** @typedef {{id: string, label: string}} SignupFieldSnapshot */
/** @typedef {{fieldId?: string, label: string, value: string}} SignupAnswer */
/** @typedef {'pending'|'approved'|'rejected'|'cancelled'} SignupStatus */

/**
 * @typedef {{
 *   admissionLimit: number | null,
 *   allowWaitlist: boolean,
 *   title: string,
 *   intro: string,
 *   fields: SignupField[]
 * }} SignupFormConfig
 */

/**
 * @typedef {{
 *   id: string,
 *   kind: string,
 *   token: string,
 *   open: boolean,
 *   revision: number,
 *   config: SignupFormConfig
 * }} SignupForm
 */

/**
 * Answers written since migration 0008 carry the permanent field id and the
 * field snapshot of that submission. Older rows only have label/value pairs
 * and no `fields` array.
 * @typedef {{
 *   id: string,
 *   status: SignupStatus,
 *   createdAt: string,
 *   answers: SignupAnswer[],
 *   fields?: SignupFieldSnapshot[],
 *   waitlisted?: boolean
 * }} SignupEntry
 */

export {};
