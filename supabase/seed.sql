-- Crystal People - Lite
-- Seed Data: 20 Sample Employees + Realistic Monthly Performance Reviews
-- Run this after schema.sql in the Supabase SQL Editor.

INSERT INTO public.employees (employee_code, full_name, email, department, designation, joining_date)
VALUES
  ('EMP001', 'Aarav Mehta', 'employee1@crystal.com', 'Engineering', 'Senior Software Engineer', '2023-03-15'),
  ('EMP002', 'Elena Rostova', 'employee2@crystal.com', 'Product', 'Product Manager', '2023-06-01'),
  ('EMP003', 'Marcus Vance', 'marcus.vance@crystal.com', 'Engineering', 'Frontend Lead', '2022-11-10'),
  ('EMP004', 'Priya Nair', 'priya.nair@crystal.com', 'Design', 'Senior UX Designer', '2023-08-21'),
  ('EMP005', 'Daniel Kim', 'daniel.kim@crystal.com', 'Engineering', 'Backend Engineer', '2024-01-15'),
  ('EMP006', 'Sofia Alvarez', 'sofia.alvarez@crystal.com', 'Sales', 'Account Executive', '2023-04-03'),
  ('EMP007', 'Liam O''Connor', 'liam.oconnor@crystal.com', 'Operations', 'Operations Specialist', '2022-09-12'),
  ('EMP008', 'Hannah Brooks', 'hannah.brooks@crystal.com', 'People & HR', 'HR Business Partner', '2023-02-06'),
  ('EMP009', 'Rohan Kapoor', 'rohan.kapoor@crystal.com', 'Engineering', 'DevOps Engineer', '2024-03-18'),
  ('EMP010', 'Chloe Laurent', 'chloe.laurent@crystal.com', 'Design', 'Product Designer', '2024-05-01'),
  ('EMP011', 'Noah Bennett', 'noah.bennett@crystal.com', 'Finance', 'Financial Analyst', '2023-09-11'),
  ('EMP012', 'Mei Lin Chen', 'meilin.chen@crystal.com', 'Engineering', 'QA Automation Engineer', '2024-02-12'),
  ('EMP013', 'Ethan Wright', 'ethan.wright@crystal.com', 'Sales', 'Enterprise Sales Lead', '2022-07-19'),
  ('EMP014', 'Zara Siddiqui', 'zara.siddiqui@crystal.com', 'Product', 'Associate Product Manager', '2024-07-08'),
  ('EMP015', 'Lucas Meyer', 'lucas.meyer@crystal.com', 'Engineering', 'Full Stack Engineer', '2023-10-23'),
  ('EMP016', 'Amara Okafor', 'amara.okafor@crystal.com', 'Operations', 'Supply Chain Coordinator', '2024-04-15'),
  ('EMP017', 'Julian Park', 'julian.park@crystal.com', 'Finance', 'Senior Accountant', '2022-12-05'),
  ('EMP018', 'Nadia Kowalski', 'nadia.kowalski@crystal.com', 'People & HR', 'Talent Acquisition Lead', '2023-05-22'),
  ('EMP019', 'Victor Santos', 'victor.santos@crystal.com', 'Sales', 'Customer Success Manager', '2024-06-03'),
  ('EMP020', 'Grace Holloway', 'grace.holloway@crystal.com', 'Engineering', 'Data Engineer', '2024-08-19')
ON CONFLICT (employee_code) DO NOTHING;

-- Seed Monthly Performance Reviews (August 2026 - December 2026)
-- Note: EMP001 and EMP002 intentionally have rich history through Nov 2026
-- and are pending for Dec 2026 so managers can test creating new reviews immediately.

WITH review_seed (
  employee_code,
  review_month,
  output_quality,
  attendance,
  teamwork,
  manager_comment,
  ai_summary,
  ai_strengths,
  ai_improvements,
  ai_recommendations
) AS (
  VALUES
    -- EMP001 (Demo Employee 1) - 4 months of history
    (
      'EMP001', DATE '2026-08-01', 4, 4, 3,
      'Delivered the core API refactor on schedule with clean test coverage. Needs to share architecture decisions earlier in sprint planning.',
      'Aarav delivered solid technical output and reliable attendance in August, with room to strengthen early cross-team alignment.',
      '["Delivered core API refactor on schedule","Maintained clean test coverage","Consistent attendance throughout the sprint"]'::jsonb,
      '["Sharing architecture decisions earlier during sprint planning"]'::jsonb,
      '["Circulate brief RFC notes 48 hours before sprint planning","Schedule quick mid-sprint design syncs with frontend peers"]'::jsonb
    ),
    (
      'EMP001', DATE '2026-09-01', 4, 5, 4,
      'Strong reliability and zero missed standups. Improved collaboration during code reviews and helped unblock backend endpoints.',
      'Aarav demonstrated strong dependability with perfect attendance and noticeable growth in collaborative code reviews.',
      '["Perfect attendance and standup consistency","Proactive support unblocking backend endpoints","Constructive participation in code reviews"]'::jsonb,
      '["Continuing to document recurring integration patterns"]'::jsonb,
      '["Lead one knowledge-sharing walkthrough on API error handling","Maintain current cadence of early PR feedback"]'::jsonb
    ),
    (
      'EMP001', DATE '2026-10-01', 5, 5, 4,
      'Exceptional release execution on the billing sync pipeline. Zero post-release regressions and steady support for junior engineers.',
      'Aarav achieved top-tier engineering quality and attendance in October while mentoring peers effectively.',
      '["Zero post-release regressions on billing sync pipeline","Excellent attendance and sprint predictability","Steady mentoring support for junior engineers"]'::jsonb,
      '["Expanding cross-functional visibility with product stakeholders"]'::jsonb,
      '["Share weekly release readiness summaries with Product","Document billing sync runbooks for on-call handoffs"]'::jsonb
    ),
    (
      'EMP001', DATE '2026-11-01', 5, 5, 5,
      'Outstanding month across every dimension. Led the latency reduction initiative and coordinated seamlessly across Engineering and QA.',
      'Aarav delivered exemplary performance across output quality, attendance, and cross-team collaboration in November.',
      '["Led latency reduction initiative with measurable results","Perfect attendance and operational reliability","Seamless coordination across Engineering and QA"]'::jsonb,
      '["No critical gaps noted; focus on sustaining balance"]'::jsonb,
      '["Present latency optimization learnings at the engineering all-hands","Identify one Q1 platform reliability goal to champion"]'::jsonb
    ),

    -- EMP002 (Demo Employee 2) - 3 months of history
    (
      'EMP002', DATE '2026-09-01', 4, 5, 4,
      'Clear product specs and strong stakeholder communication. Roadmap prioritization for Q4 was well structured.',
      'Elena maintained excellent attendance and clear product documentation while keeping Q4 priorities well organized.',
      '["Clear and well-structured product specifications","Reliable attendance across all planning ceremonies","Effective stakeholder communication"]'::jsonb,
      '["Validating edge-case acceptance criteria earlier with QA"]'::jsonb,
      '["Include QA leads in initial spec review sessions","Add explicit edge-case checklists to feature briefs"]'::jsonb
    ),
    (
      'EMP002', DATE '2026-10-01', 4, 4, 5,
      'Facilitated smooth cross-team alignment between Design and Engineering during scope adjustments.',
      'Elena excelled in team collaboration during October scope changes while maintaining solid output quality.',
      '["Strong cross-team alignment between Design and Engineering","Constructive handling of mid-quarter scope changes","Consistent delivery of sprint-ready PRDs"]'::jsonb,
      '["Tightening turnaround on post-launch metric readouts"]'::jsonb,
      '["Automate weekly KPI snapshots prior to Monday reviews","Block dedicated Friday hours for launch retrospectives"]'::jsonb
    ),
    (
      'EMP002', DATE '2026-11-01', 5, 5, 4,
      'Delivered comprehensive customer discovery synthesis and crisp Q1 roadmap proposals ahead of leadership review.',
      'Elena produced high-impact discovery synthesis with excellent attendance and strong cross-functional execution.',
      '["Comprehensive customer discovery synthesis","Delivered Q1 roadmap proposals ahead of schedule","High reliability and attendance"]'::jsonb,
      '["Ensuring engineering capacity buffers are reflected early"]'::jsonb,
      '["Co-review Q1 capacity assumptions with Engineering leads","Share customer interview highlights in a brief digest"]'::jsonb
    ),

    -- EMP003 - EMP014 (Completed for Dec 2026 + prior history for rich team trends)
    ('EMP003', DATE '2026-09-01', 4, 4, 4, 'Consistent frontend delivery and thorough PR reviews across the design system update.', NULL, NULL, NULL, NULL),
    ('EMP003', DATE '2026-10-01', 5, 4, 5, 'Shipped accessibility upgrades across core tables and mentored two engineers on state management.', NULL, NULL, NULL, NULL),
    ('EMP003', DATE '2026-11-01', 4, 5, 5, 'Great team coordination during the dashboard redesign and dependable sprint attendance.', NULL, NULL, NULL, NULL),
    ('EMP003', DATE '2026-12-01', 5, 5, 5, 'Delivered the December UI polish milestone ahead of schedule while keeping team velocity high.', 'Marcus demonstrated exceptional UI execution, full attendance, and collaborative leadership in December.', '["Delivered UI polish milestone ahead of schedule","Perfect attendance","Strong mentorship and team velocity support"]'::jsonb, '["Continue balancing review load across senior peers"]'::jsonb, '["Delegate routine UI triage rotations in January","Document component accessibility standards"]'::jsonb),

    ('EMP004', DATE '2026-10-01', 5, 4, 4, 'High-craft wireframes and responsive prototypes for the performance portal.', NULL, NULL, NULL, NULL),
    ('EMP004', DATE '2026-11-01', 4, 5, 5, 'Partnered closely with Frontend to resolve responsive spacing details rapidly.', NULL, NULL, NULL, NULL),
    ('EMP004', DATE '2026-12-01', 5, 5, 4, 'Produced clean interactive prototypes and clear design tokens for handoff.', 'Priya delivered high-craft design artifacts with excellent attendance and smooth engineering handoff.', '["Clean interactive prototypes and design tokens","Perfect attendance","Strong attention to responsive layout craft"]'::jsonb, '["Collecting async stakeholder feedback earlier in drafts"]'::jsonb, '["Run 15-minute Loom walkthroughs before formal design reviews"]'::jsonb),

    ('EMP005', DATE '2026-10-01', 4, 4, 3, 'Solid database query optimizations; should communicate blockers sooner in daily standups.', NULL, NULL, NULL, NULL),
    ('EMP005', DATE '2026-11-01', 4, 4, 4, 'Improved communication on schema migrations and kept API latency within SLA.', NULL, NULL, NULL, NULL),
    ('EMP005', DATE '2026-12-01', 4, 5, 4, 'Reliable endpoint delivery and noticeably better collaboration with frontend developers.', 'Daniel maintained strong backend quality and improved cross-team responsiveness alongside perfect attendance.', '["Reliable API endpoint delivery","Perfect attendance","Improved collaboration with frontend peers"]'::jsonb, '["Adding more integration edge-case tests proactively"]'::jsonb, '["Pair with QA on negative-path API test suites","Document query index choices in PR descriptions"]'::jsonb),

    ('EMP006', DATE '2026-10-01', 4, 5, 4, 'Strong pipeline hygiene and consistent client follow-ups throughout October.', NULL, NULL, NULL, NULL),
    ('EMP006', DATE '2026-11-01', 5, 4, 5, 'Exceeded monthly renewal targets and supported peer deal reviews generously.', NULL, NULL, NULL, NULL),
    ('EMP006', DATE '2026-12-01', 5, 5, 5, 'Closed Q4 enterprise accounts smoothly and partnered well with Customer Success on handoffs.', 'Sofia achieved standout December results with strong enterprise closures and seamless team handoffs.', '["Strong Q4 enterprise account closures","Perfect attendance","Seamless handoffs with Customer Success"]'::jsonb, '["Maintain CRM note granularity during peak week"]'::jsonb, '["Share Q4 enterprise win playbook with newer reps"]'::jsonb),

    ('EMP007', DATE '2026-11-01', 4, 5, 4, 'Kept vendor onboarding timelines on track with dependable daily attendance.', NULL, NULL, NULL, NULL),
    ('EMP007', DATE '2026-12-01', 4, 4, 4, 'Steady operational execution across year-end logistics and clear team updates.', 'Liam delivered reliable year-end operational coordination and steady team communication.', '["Steady execution on year-end logistics","Clear operational status updates"]'::jsonb, '["Automating recurring weekly vendor status trackers"]'::jsonb, '["Standardize the vendor checklist template for Q1"]'::jsonb),

    ('EMP008', DATE '2026-11-01', 5, 5, 5, 'Orchestrated annual policy updates and supported manager calibration workshops seamlessly.', NULL, NULL, NULL, NULL),
    ('EMP008', DATE '2026-12-01', 5, 5, 5, 'Led December onboarding cohorts smoothly with thoughtful employee care and zero delays.', 'Hannah excelled across policy execution, attendance, and cross-department coordination in December.', '["Smooth December onboarding cohort execution","Perfect attendance","Proactive support for department leads"]'::jsonb, '["Documenting FAQ updates for self-service access"]'::jsonb, '["Publish an internal onboarding FAQ hub before January intake"]'::jsonb),

    ('EMP009', DATE '2026-11-01', 4, 4, 4, 'Stabilized CI build times and responded quickly to staging environment alerts.', NULL, NULL, NULL, NULL),
    ('EMP009', DATE '2026-12-01', 4, 5, 4, 'Great uptime discipline during December deployments and helpful pairing on Docker configs.', 'Rohan maintained high deployment reliability and strong availability during December releases.', '["Strong uptime discipline during December deployments","Perfect attendance","Helpful pairing on container configuration"]'::jsonb, '["Sharing infrastructure change windows earlier with product teams"]'::jsonb, '["Post a weekly deployment calendar in the engineering channel"]'::jsonb),

    ('EMP010', DATE '2026-11-01', 4, 4, 4, 'Delivered clean mobile responsive mocks and incorporated feedback constructively.', NULL, NULL, NULL, NULL),
    ('EMP010', DATE '2026-12-01', 4, 4, 5, 'Great collaborative energy during design critiques and solid iteration speed.', 'Chloe brought strong collaboration to design critiques while delivering consistent responsive work.', '["Constructive participation in design critiques","Consistent responsive UI output"]'::jsonb, '["Refining micro-copy consistency across empty states"]'::jsonb, '["Review empty-state copy patterns alongside Product before handoff"]'::jsonb),

    ('EMP011', DATE '2026-11-01', 4, 5, 4, 'Accurate monthly variance reporting and punctual attendance across finance close.', NULL, NULL, NULL, NULL),
    ('EMP011', DATE '2026-12-01', 5, 5, 4, 'Completed year-end budget reconciliation ahead of deadline with zero discrepancies.', 'Noah delivered error-free year-end reconciliation with perfect attendance and solid cross-team coordination.', '["Zero-discrepancy year-end budget reconciliation","Completed ahead of deadline","Perfect attendance"]'::jsonb, '["Summarizing budget assumptions in plain language for non-finance leads"]'::jsonb, '["Include a 3-bullet executive summary with monthly budget sheets"]'::jsonb),

    ('EMP012', DATE '2026-11-01', 4, 5, 4, 'Expanded regression suite coverage and caught two edge-case validation bugs before release.', NULL, NULL, NULL, NULL),
    ('EMP012', DATE '2026-12-01', 5, 4, 5, 'Automated smoke checks for critical review flows and collaborated closely with developers.', 'Mei Lin strengthened release confidence through automated smoke checks and close developer collaboration.', '["Automated smoke checks for critical flows","Strong collaboration with developers on bug triage"]'::jsonb, '["Maintaining test flakiness monitoring post-merge"]'::jsonb, '["Add weekly test stability metrics to the QA digest"]'::jsonb),

    ('EMP013', DATE '2026-11-01', 4, 4, 3, 'Strong client presentations, though internal forecast updates were occasionally late.', NULL, NULL, NULL, NULL),
    ('EMP013', DATE '2026-12-01', 4, 4, 4, 'Improved forecast cadence in December and closed key annual renewals cleanly.', 'Ethan improved internal forecast timeliness while maintaining solid enterprise renewal execution.', '["Closed key annual renewals cleanly","Improved internal forecast update cadence"]'::jsonb, '["Looping in legal reviewers earlier on custom contracts"]'::jsonb, '["Submit contract redlines at least 5 business days before close"]'::jsonb),

    ('EMP014', DATE '2026-11-01', 3, 5, 4, 'Very reliable attendance and supportive attitude; product requirement edge cases need deeper review.', NULL, NULL, NULL, NULL),
    ('EMP014', DATE '2026-12-01', 4, 5, 4, 'Clear improvement in requirement clarity and user story acceptance criteria this month.', 'Zara showed clear growth in PRD clarity while sustaining excellent attendance and teamwork.', '["Noticeable improvement in requirement clarity","Perfect attendance","Supportive cross-team attitude"]'::jsonb, '["Continuing to sharpen metric definitions in feature briefs"]'::jsonb, '["Pair with senior PMs on success-metric framing for Q1 initiatives"]'::jsonb),

    -- EMP015 - EMP020 (Historical reviews through Nov 2026; pending for Dec 2026)
    ('EMP015', DATE '2026-10-01', 4, 4, 4, 'Balanced full-stack feature work effectively and supported sprint bug bashes.', NULL, NULL, NULL, NULL),
    ('EMP015', DATE '2026-11-01', 4, 5, 4, 'Consistent delivery on dashboard filters and dependable attendance.', NULL, NULL, NULL, NULL),
    ('EMP016', DATE '2026-10-01', 4, 4, 5, 'Coordinated cross-regional shipments smoothly and communicated delays proactively.', NULL, NULL, NULL, NULL),
    ('EMP016', DATE '2026-11-01', 4, 4, 4, 'Maintained accurate inventory reconciliations throughout November.', NULL, NULL, NULL, NULL),
    ('EMP017', DATE '2026-10-01', 5, 5, 4, 'Thorough audit preparation and punctual close procedures.', NULL, NULL, NULL, NULL),
    ('EMP017', DATE '2026-11-01', 5, 5, 4, 'High accuracy on Q4 tax filings and strong support for external auditors.', NULL, NULL, NULL, NULL),
    ('EMP018', DATE '2026-10-01', 4, 5, 5, 'Built strong candidate pipelines for engineering roles and kept hiring managers informed.', NULL, NULL, NULL, NULL),
    ('EMP018', DATE '2026-11-01', 4, 4, 5, 'Reduced interview scheduling turnaround and led structured debriefs.', NULL, NULL, NULL, NULL),
    ('EMP019', DATE '2026-10-01', 4, 4, 4, 'Positive customer onboarding scores and responsive ticket escalations.', NULL, NULL, NULL, NULL),
    ('EMP019', DATE '2026-11-01', 3, 4, 4, 'Good client rapport, though QBR deck preparation needs earlier start.', NULL, NULL, NULL, NULL),
    ('EMP020', DATE '2026-10-01', 4, 5, 4, 'Built clean ETL pipelines for analytics reporting with strong reliability.', NULL, NULL, NULL, NULL),
    ('EMP020', DATE '2026-11-01', 5, 5, 4, 'Improved warehouse query speed significantly and documented data lineage clearly.', NULL, NULL, NULL, NULL)
)
INSERT INTO public.reviews (
  employee_id,
  review_month,
  output_quality,
  attendance,
  teamwork,
  manager_comment,
  ai_summary,
  ai_strengths,
  ai_improvements,
  ai_recommendations
)
SELECT
  e.id,
  rs.review_month,
  rs.output_quality,
  rs.attendance,
  rs.teamwork,
  rs.manager_comment,
  rs.ai_summary,
  rs.ai_strengths,
  rs.ai_improvements,
  rs.ai_recommendations
FROM review_seed rs
JOIN public.employees e ON e.employee_code = rs.employee_code
ON CONFLICT (employee_id, review_month) DO NOTHING;
