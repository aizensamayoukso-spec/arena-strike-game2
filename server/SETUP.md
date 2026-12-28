# Supabase setup (Arena Strike)

1. Supabase > SQL Editor > New query > paste `server/supabase.sql` > Run.
2. Authentication > Sign In / Providers > Email: turn OFF "Confirm email" (the game uses username + password, not real emails).
3. Create your account in the game, then in SQL Editor run:
   `update public.profiles set role = 'owner' where username_lower = 'your_username_lowercase';`
4. Friend account (all skins/agents, no panel):
   `update public.profiles set role = 'admin' where username_lower = 'friend_username_lowercase';`
5. NEVER put the secret key (sb_secret_...) in the repo or in chat. Only the URL and the publishable key go in `docs/config.js`.

Server functions (called from the game with supabase.rpc): check_ban, create_profile, touch_profile, my_profile,
submit_match, claim_rank_cp, buy_item, report_player, admin_find_user, admin_add_points, admin_grant_item,
admin_ban, admin_unban, admin_list_bans, admin_list_reports, admin_set_role.
Tested locally on PostgreSQL 16 with a Supabase auth stub (permissions, ban by account/device/IP + duration, buy, rank CP once, match reward caps).

## Friends (v1.41.0)
Re-run `server/supabase.sql` once (SQL Editor > New query > paste > Run). It adds the `friendships` table and the functions send_friend_request, respond_friend_request, remove_friend, list_friends. Friends are added by username only.
