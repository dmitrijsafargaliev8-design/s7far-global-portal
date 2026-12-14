# S7FAR — Global Sound Universe (Next.js 15 + Three.js WebGL + GSAP + Supabase)

## Быстрый деплой за 1 минуту (Ноут / Termux)
1. Распакуй архив и зайди в папку `s7far-global-portal`.
2. Запусти `./deploy_s7far.sh` (создаст репозиторий `dmitrijsafargaliev8-design/s7far-global-portal` и запушит код).
3. Открой [vercel.com/new](https://vercel.com/new) → **Import** `s7far-global-portal` → **Deploy**.
4. Для живой базы фанатов/броней добавь в **Vercel → Settings → Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL=https://gvchnafwkbanxkgfwdje.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=<твой anon key из Supabase>`
   И выполни `supabase/migrations/20261214_s7far_portal.sql` в Supabase SQL Editor.
