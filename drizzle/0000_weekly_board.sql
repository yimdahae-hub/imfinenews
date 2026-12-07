CREATE TABLE `good_news_posts` (
  `id` text PRIMARY KEY NOT NULL,
  `author_hash` text NOT NULL,
  `created_at` integer NOT NULL,
  `title` text NOT NULL,
  `message` text NOT NULL,
  `deleted_at` integer
);
--> statement-breakpoint
CREATE INDEX `good_news_visible` ON `good_news_posts` (`created_at` DESC, `id` DESC) WHERE `deleted_at` IS NULL;
--> statement-breakpoint
CREATE INDEX `good_news_author` ON `good_news_posts` (`author_hash`, `created_at`);
