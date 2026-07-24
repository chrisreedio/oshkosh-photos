PRAGMA foreign_keys = ON;

INSERT INTO `albums` (
  `id`, `slug`, `title`, `description`, `location`, `timezone`,
  `starts_on`, `ends_on`, `status`, `published_at`, `created_at`, `updated_at`
) VALUES (
  '01J00000000000000000000001',
  'oshkosh-airventure-2026',
  'EAA AirVenture Oshkosh 2026',
  'A week of aviation photography from EAA AirVenture Oshkosh.',
  'Oshkosh, Wisconsin',
  'America/Chicago',
  '2026-07-20',
  '2026-07-26',
  'published',
  '2026-07-20T05:00:00.000Z',
  '2026-07-20T05:00:00.000Z',
  '2026-07-20T05:00:00.000Z'
)
ON CONFLICT(`slug`) DO UPDATE SET
  `title` = excluded.`title`,
  `description` = excluded.`description`,
  `location` = excluded.`location`,
  `timezone` = excluded.`timezone`,
  `starts_on` = excluded.`starts_on`,
  `ends_on` = excluded.`ends_on`,
  `status` = excluded.`status`,
  `published_at` = excluded.`published_at`,
  `updated_at` = excluded.`updated_at`;

INSERT INTO `tags` (`id`, `slug`, `name`, `category`, `description`, `created_at`, `updated_at`) VALUES
  ('01J00000000000000000000002', 'f-4u-corsair', 'F-4U Corsair', 'aircraft', NULL, '2026-07-20T05:00:00.000Z', '2026-07-20T05:00:00.000Z'),
  ('01J00000000000000000000003', 'aerobatics', 'Aerobatics', 'activity', NULL, '2026-07-20T05:00:00.000Z', '2026-07-20T05:00:00.000Z'),
  ('01J00000000000000000000004', 'f-16', 'F-16', 'aircraft', NULL, '2026-07-20T05:00:00.000Z', '2026-07-20T05:00:00.000Z')
ON CONFLICT(`slug`) DO UPDATE SET
  `name` = excluded.`name`,
  `category` = excluded.`category`,
  `updated_at` = excluded.`updated_at`;
