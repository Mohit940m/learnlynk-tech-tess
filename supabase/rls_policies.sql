create policy "leads_select_policy"
on public.leads as permissive
for select
using (
  -- Admin can view all leads of same tenant
  (
    auth.jwt()->>'role' = 'admin'
    AND (auth.jwt()->>'tenant_id')::uuid = tenant_id
  )

  OR

  -- Counselor can see leads they own (same tenant)
  (
    owner_id = auth.uid()
    AND (auth.jwt()->>'tenant_id')::uuid = tenant_id
  )

  OR

  -- Counselor can see leads if owner is in same team
  EXISTS (
    SELECT 1
    FROM public.user_teams ut1
    JOIN public.user_teams ut2 ON ut1.team_id = ut2.team_id
    WHERE ut1.user_id = auth.uid()
    AND ut2.user_id = public.leads.owner_id
    AND ut1.tenant_id = public.leads.tenant_id
  )
);
