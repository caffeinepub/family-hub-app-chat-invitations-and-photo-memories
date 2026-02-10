# Specification

## Summary
**Goal:** Provide an authenticated family hub with chat, invitations, and a photo memories gallery, styled with a warm scrapbook theme.

**Planned changes:**
- Add Internet Identity sign-in/out and gate all app features behind authentication; reject unauthenticated backend mutations.
- Build a Chat section where authenticated users can post text messages and browse message history with pagination and refresh-based updates.
- Build an Invitations section to create and list event invitations (title, description, date/time, location, optional RSVP notes) and view invitation details.
- Build a Photos section to upload images with optional captions, show a gallery grid and image detail view, and enforce a clear max upload size with friendly validation.
- Add moderation controls: creators can delete their own chat messages/invitations/photos; any authenticated user can report any item (stored as a report record).
- Add simple navigation across Chat, Invitations, and Photos with consistent loading/empty/error states in English.
- Apply a cohesive warm “family scrapbook” visual theme (avoiding blue/purple) consistently across pages.
- Include generated static theme images under `frontend/public/assets/generated` and render them in the UI as static assets.

**User-visible outcome:** After signing in with Internet Identity, family members can chat, create and view invitations, upload and browse memorable photos, and delete their own items or report any item—all within a warm scrapbook-styled app with clear navigation and states.
