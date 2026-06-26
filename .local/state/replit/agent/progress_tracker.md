[x] 1. Install the required packages
[x] 2. Restart the workflow to see if the project is working
[x] 3. If the app uses external auth (Supabase Auth, Firebase, NextAuth, Clerk, Base44 auth, etc.), replace it with Replit Auth — see the replit-migration-guardrails skill at .local/secondary_skills/replit-migration-guardrails/SKILL.md. Skip if the app has no login flow. (App uses custom JWT auth — kept as-is, no external auth provider to replace)
[x] 4. If the app calls external integrations (direct OpenAI / Anthropic / SendGrid / Twilio / Stripe / Base44 integrations, etc.), replace them with Replit integrations — see the replit-migration-guardrails skill at .local/secondary_skills/replit-migration-guardrails/SKILL.md. If a capability has no matching Replit integration, use the environment-secrets skill to request the key from the user. Skip if none apply. (No external API integrations found)
[x] 5. Verify the project works end-to-end: use the testing agent (see the testing skill) to exercise the main flows, then use the feedback tool to screenshot and confirm with the user
[x] 6. Inform user the import is completed and they can start building, mark the import as completed using the complete_project_import tool
[x] 7. UI Polish (Jun 26 2026): Implemented all 8 requested improvements:
     - Ambient glow on video player using canvas color extraction (dominant color sampled every 600ms, smooth radial gradient transition)
     - Description box redesigned: views + date always visible at top, hashtags inline, Show More/Less animation
     - All profile pictures circular everywhere: VideoCard, CommentSection, Channel page, Search page, Navbar, WatchPage
     - Home page grid redesigned: 2/3/4/5/6 col responsive grid (removed featured layout), YouTube-like uniform cards
     - Video cards improved: rounded thumbnails, duration badge, circular avatar, hover zoom + shadow + lift animation
     - Channel page: circular avatar, improved banner, professional 4-col video grid, better tabs
     - Global consistency: all CSS vars used throughout, unified spacing/border-radius/avatar sizing
     - Performance: no duplicate code, shared ChannelAvatar component exported from VideoCard.tsx
[x] 8. Verified Badge System + Mobile Header Fix (Jun 26 2026):
     - Created VerifiedBadge component (blue circle with checkmark, 4 sizes: xs/sm/md/lg)
     - Badge appears on: VideoCard (all 3 layouts), CommentSection (comment authors), WatchPage (channel row), Channel page (header), Search page (channel cards)
     - Auto-verification logic in subscribe API: checks 100K subscribers + 1M total views + isActive on every subscribe/unsubscribe
     - Constants VERIFICATION_MIN_SUBSCRIBERS and VERIFICATION_MIN_VIEWS in lib/utils.ts (easy to change)
     - Mobile header fixed: Bell and Avatar hidden on < lg breakpoint (bottom nav covers those slots)
     - No duplicate avatars on any mobile screen size
