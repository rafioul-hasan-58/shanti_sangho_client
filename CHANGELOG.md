# Changelog
- Refreshed the English and Bangla landing page with green and gold styling, responsive photos, custom sports illustrations, carousel controls, and gentle transitions. All sections retain their original order. On phones, the chat button sits in the header and Harun appears above Roman and Lutfor.
- Added a smiling skateboarder built around the club crest. It appears while pages or the first homepage photo load, with English and Bangla loading labels and a still pose for reduced motion. The looping preview is available at `/images/shanti-skater.gif`.
- Initial scaffold: Next.js 15, Tailwind, en/bn, hero carousel, dashboards, role switcher.
- Added nullable `dateOfBirth` (`DateTime?`) support across user/member types, `memberService` and `AuthContext`, Profile & Settings form, Admin User Edit modal, and User/Member Details views, with a wheel-style birthday picker modal (`BirthdayPickerModal` / `WheelPickerColumn`).
- Replaced remaining UI-facing "User"/"Users"/"ইউজার" terminology with "Member"/"Members"/"সদস্য" across navigation, overview, member management, modals, details views, FAQ, and auth error messages.
- Added `preferredLanguage` (`"bn"` | `"en"`) persistence in Profile & Settings, `LanguageSwitcher`, login/register redirects, and zero-latency cookie-backed `middleware.ts` routing.
- Added free OpenStreetMap/Leaflet location-based profile cover banner (with default club cover SVG fallback) in `MemberFullPageView` and interactive map location picker (`LocationPickerModal`) in Profile & Settings and Admin Member Edit.
- Added an **Add Location** button in the Profile & Settings header, 3-part local reverse geocoding (`zoom=14`), and a **Your location is detected** confirmation step (`DetectedLocationConfirm`) that populates `currentLocation`.
- Added live `LocationCoverBanner` (map cover or default cover SVG) with overlapping avatar to the Profile & Settings header card.
