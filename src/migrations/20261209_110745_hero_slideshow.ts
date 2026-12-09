import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`pages_blocks_hero_slides_ctas\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`icon\` text,
  	\`link_label\` text,
  	\`link_url\` text,
  	\`link_new_tab\` integer DEFAULT false,
  	\`link_appearance\` text DEFAULT 'primary',
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages_blocks_hero_slides\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_slides_ctas_order_idx\` ON \`pages_blocks_hero_slides_ctas\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_slides_ctas_parent_id_idx\` ON \`pages_blocks_hero_slides_ctas\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`pages_blocks_hero_slides\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`tab_label\` text,
  	\`eyebrow\` text,
  	\`headline\` text,
  	\`subheadline\` text,
  	\`background_theme\` text DEFAULT 'merlot-aurora',
  	\`hero_media_id\` integer,
  	\`secondary_media_id\` integer,
  	FOREIGN KEY (\`hero_media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`secondary_media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages_blocks_hero\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_slides_order_idx\` ON \`pages_blocks_hero_slides\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_slides_parent_id_idx\` ON \`pages_blocks_hero_slides\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_slides_hero_media_idx\` ON \`pages_blocks_hero_slides\` (\`hero_media_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_hero_slides_secondary_media_idx\` ON \`pages_blocks_hero_slides\` (\`secondary_media_id\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_hero_slides_ctas\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`icon\` text,
  	\`link_label\` text,
  	\`link_url\` text,
  	\`link_new_tab\` integer DEFAULT false,
  	\`link_appearance\` text DEFAULT 'primary',
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v_blocks_hero_slides\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_slides_ctas_order_idx\` ON \`_pages_v_blocks_hero_slides_ctas\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_slides_ctas_parent_id_idx\` ON \`_pages_v_blocks_hero_slides_ctas\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_hero_slides\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`tab_label\` text,
  	\`eyebrow\` text,
  	\`headline\` text,
  	\`subheadline\` text,
  	\`background_theme\` text DEFAULT 'merlot-aurora',
  	\`hero_media_id\` integer,
  	\`secondary_media_id\` integer,
  	\`_uuid\` text,
  	FOREIGN KEY (\`hero_media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`secondary_media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v_blocks_hero\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_slides_order_idx\` ON \`_pages_v_blocks_hero_slides\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_slides_parent_id_idx\` ON \`_pages_v_blocks_hero_slides\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_slides_hero_media_idx\` ON \`_pages_v_blocks_hero_slides\` (\`hero_media_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_hero_slides_secondary_media_idx\` ON \`_pages_v_blocks_hero_slides\` (\`secondary_media_id\`);`)
  await db.run(sql`ALTER TABLE \`pages_blocks_hero\` ADD \`autoplay_seconds\` numeric DEFAULT 6;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_hero\` ADD \`autoplay_seconds\` numeric DEFAULT 6;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`pages_blocks_hero_slides_ctas\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_hero_slides\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_hero_slides_ctas\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_hero_slides\`;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_hero\` DROP COLUMN \`autoplay_seconds\`;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_hero\` DROP COLUMN \`autoplay_seconds\`;`)
}
