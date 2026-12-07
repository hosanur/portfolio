-- =====================================================================
-- seed.sql — Initial content (safe to run once; re-running is idempotent)
--
-- Only CONFIRMED information is filled in. Everything else is left blank
-- for the owner to complete in the Admin Dashboard.
-- Skills, project ideas and learning roadmap items are inserted as DRAFTS:
-- they are NOT visible on the public website until the owner reviews,
-- confirms and publishes them.
-- =====================================================================

insert into public.profile (id, full_name, professional_title, short_intro, current_focus, about_heading, about_lead, career_direction)
values (
  1,
  'Hosenur Jaman Jony',
  'Network Engineer · ISP Operations',
  'I work in the Internet Service Provider industry across customer and technical support, network troubleshooting and day-to-day network infrastructure operations.',
  'Building towards NOC and Core Network Engineering.',
  'Keeping subscribers connected, one layer at a time.',
  'My work sits where customers meet the network — diagnosing faults, supporting access infrastructure and learning how ISP networks are built and operated end to end.',
  'Developing towards NOC Engineering and Core Network Engineering.'
)
on conflict (id) do nothing;

insert into public.site_settings (id, site_title, hero_eyebrow, hero_subtitle, nav_labels, section_visibility,
                                  contact_heading, contact_intro, footer_text, seo_title, seo_description, seo_keywords)
values (
  1,
  'Hosenur Jaman Jony',
  'Network Engineering — ISP Operations',
  'Network support, troubleshooting and ISP infrastructure operations.',
  '{"about":"About","experience":"Experience","skills":"Expertise","projects":"Projects","certifications":"Certifications","education":"Education","learning":"Learning","contact":"Contact"}'::jsonb,
  '{"about":true,"experience":true,"skills":true,"projects":true,"certifications":true,"education":true,"learning":true,"contact":true}'::jsonb,
  'Let''s talk networks.',
  'For roles, collaboration or a technical conversation about ISP operations, send a message and I will reply by email.',
  'Built and maintained by Hosenur Jaman Jony.',
  'Hosenur Jaman Jony — Network Engineering · ISP Operations',
  'Portfolio of Hosenur Jaman Jony — ISP operations, network support and network infrastructure, building towards NOC and core network engineering.',
  'network engineer, ISP, NOC, GPON, MikroTik, network support'
)
on conflict (id) do nothing;

-- ---------- Skill categories & skills (DRAFT, no proficiency yet) ----------
do $$
declare c_net uuid; c_isp uuid; c_mon uuid; c_os uuid;
begin
  if exists (select 1 from public.skill_categories) then return; end if;

  insert into public.skill_categories (name, description, sort_order) values ('Networking', 'Protocols and fundamentals', 1) returning id into c_net;
  insert into public.skill_categories (name, description, sort_order) values ('ISP Infrastructure', 'Access and optical network platforms', 2) returning id into c_isp;
  insert into public.skill_categories (name, description, sort_order) values ('Monitoring & Troubleshooting', 'Visibility and fault isolation', 3) returning id into c_mon;
  insert into public.skill_categories (name, description, sort_order) values ('Operating Systems & Tools', 'Daily working environment', 4) returning id into c_os;

  insert into public.skills (category_id, name, sort_order)
  select c_net, n, o from unnest(array['TCP/IP','IPv4','Subnetting','VLAN','Routing','Switching','NAT','DHCP','DNS','OSPF','BGP']) with ordinality as t(n, o);
  insert into public.skills (category_id, name, sort_order)
  select c_isp, n, o from unnest(array['MikroTik RouterOS','BDCOM OLT','Huawei GPON','VSOL GPON','EPON','GPON','ONU/ONT','Fiber Optics','Optical Power','PON Architecture']) with ordinality as t(n, o);
  insert into public.skills (category_id, name, sort_order)
  select c_mon, n, o from unnest(array['Zabbix','Wireshark','Ping','Traceroute','MTR','Telnet','Network Troubleshooting']) with ordinality as t(n, o);
  insert into public.skills (category_id, name, sort_order)
  select c_os, n, o from unnest(array['Windows','Linux','Network Utilities','Network Documentation']) with ordinality as t(n, o);
end $$;

-- ---------- Project ideas (DRAFT, status = idea) ----------
do $$
begin
  if exists (select 1 from public.projects) then return; end if;
  insert into public.projects (title, slug, summary, category, project_status, sort_order) values
    ('ISP Engineer Toolbox',               'isp-engineer-toolbox',               'A collection of everyday utilities for ISP support and operations engineers.', 'Tooling', 'idea', 1),
    ('Network Configuration Diff Analyzer','network-configuration-diff-analyzer','Compare two device configurations and highlight meaningful changes.',           'Tooling', 'idea', 2),
    ('Network Log Analyzer',               'network-log-analyzer',               'Parse and summarise device logs to speed up fault isolation.',                  'Monitoring', 'idea', 3),
    ('Network Diagram Generator',          'network-diagram-generator',          'Generate clean topology diagrams from structured device data.',                'Documentation', 'idea', 4),
    ('Fiber Color Code & Core Finder',     'fiber-color-code-core-finder',       'Look up fibre core and tube colours quickly in the field.',                    'Fiber', 'idea', 5),
    ('Network Command Generator',          'network-command-generator',          'Produce vendor-specific CLI commands from simple inputs.',                     'Tooling', 'idea', 6),
    ('PON Splitter Tree Calculator',       'pon-splitter-tree-calculator',       'Plan splitter cascades and estimate optical loss budgets.',                    'Fiber', 'idea', 7),
    ('AI Troubleshooting Assistant',       'ai-troubleshooting-assistant',       'Guided troubleshooting for common subscriber and access-network faults.',      'Automation', 'idea', 8),
    ('Network Monitoring Projects',        'network-monitoring-projects',        'Monitoring dashboards and alerting experiments.',                              'Monitoring', 'idea', 9);
end $$;

-- ---------- Learning roadmap (DRAFT) ----------
do $$
begin
  if exists (select 1 from public.learning_items) then return; end if;
  insert into public.learning_items (kind, title, description, stage, sort_order) values
    ('roadmap_noc',  'Monitoring & alerting fundamentals', 'Zabbix templates, triggers and escalation.',               'planned', 1),
    ('roadmap_noc',  'Incident handling',                  'Ticket workflow, fault isolation and clear handover notes.', 'planned', 2),
    ('roadmap_noc',  'Routing & switching operations',     'Day-to-day routing, VLAN and switching tasks at NOC level.', 'planned', 3),
    ('roadmap_core', 'Dynamic routing',                    'OSPF design and operation in lab environments.',             'planned', 1),
    ('roadmap_core', 'BGP for ISPs',                       'Upstream peering, policies and route filtering.',            'planned', 2),
    ('roadmap_core', 'Core network design',                'Redundancy, capacity planning and documentation.',           'planned', 3);
end $$;
