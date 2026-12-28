CREATE TABLE `rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`data` text NOT NULL,
	`rev` integer NOT NULL,
	`expires` integer NOT NULL
);
