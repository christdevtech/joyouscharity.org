import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`pages_blocks_volunteer_section_highlights\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`icon\` text DEFAULT 'globe',
  	\`title\` text,
  	\`description\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages_blocks_volunteer_section\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_volunteer_section_highlights_order_idx\` ON \`pages_blocks_volunteer_section_highlights\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_volunteer_section_highlights_parent_id_idx\` ON \`pages_blocks_volunteer_section_highlights\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`pages_blocks_volunteer_section\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_volunteer_section_order_idx\` ON \`pages_blocks_volunteer_section\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_volunteer_section_parent_id_idx\` ON \`pages_blocks_volunteer_section\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_volunteer_section_path_idx\` ON \`pages_blocks_volunteer_section\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`pages_blocks_contact_section\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`office_heading\` text DEFAULT 'Buea Headquarters',
  	\`office_intro\` text,
  	\`whatsapp_label\` text DEFAULT 'WhatsApp Us',
  	\`maps_label\` text DEFAULT 'Open in Maps',
  	\`form_id\` integer,
  	\`block_name\` text,
  	FOREIGN KEY (\`form_id\`) REFERENCES \`forms\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`pages_blocks_contact_section_order_idx\` ON \`pages_blocks_contact_section\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_contact_section_parent_id_idx\` ON \`pages_blocks_contact_section\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_contact_section_path_idx\` ON \`pages_blocks_contact_section\` (\`_path\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_contact_section_form_idx\` ON \`pages_blocks_contact_section\` (\`form_id\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_volunteer_section_highlights\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`icon\` text DEFAULT 'globe',
  	\`title\` text,
  	\`description\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v_blocks_volunteer_section\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_volunteer_section_highlights_order_idx\` ON \`_pages_v_blocks_volunteer_section_highlights\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_volunteer_section_highlights_parent_id_idx\` ON \`_pages_v_blocks_volunteer_section_highlights\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_volunteer_section\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_volunteer_section_order_idx\` ON \`_pages_v_blocks_volunteer_section\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_volunteer_section_parent_id_idx\` ON \`_pages_v_blocks_volunteer_section\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_volunteer_section_path_idx\` ON \`_pages_v_blocks_volunteer_section\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`_pages_v_blocks_contact_section\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`office_heading\` text DEFAULT 'Buea Headquarters',
  	\`office_intro\` text,
  	\`whatsapp_label\` text DEFAULT 'WhatsApp Us',
  	\`maps_label\` text DEFAULT 'Open in Maps',
  	\`form_id\` integer,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`form_id\`) REFERENCES \`forms\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_contact_section_order_idx\` ON \`_pages_v_blocks_contact_section\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_contact_section_parent_id_idx\` ON \`_pages_v_blocks_contact_section\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_contact_section_path_idx\` ON \`_pages_v_blocks_contact_section\` (\`_path\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_contact_section_form_idx\` ON \`_pages_v_blocks_contact_section\` (\`form_id\`);`)
  await db.run(sql`ALTER TABLE \`pages_blocks_media_gallery\` ADD \`populate_by\` text DEFAULT 'manual';`)
  await db.run(sql`ALTER TABLE \`pages_blocks_donation_channels\` ADD \`show_faqs\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_donation_channels\` ADD \`impact_tiers_heading\` text DEFAULT 'What Your Generosity Funds';`)
  await db.run(sql`ALTER TABLE \`pages_blocks_donation_channels\` ADD \`manual_channels_heading\` text DEFAULT 'Direct Transfer & International Channels';`)
  await db.run(sql`ALTER TABLE \`pages_blocks_donation_channels\` ADD \`faqs_heading\` text DEFAULT 'Donation Frequently Asked Questions';`)
  await db.run(sql`ALTER TABLE \`pages_blocks_latest_news\` ADD \`enable_filters_and_pagination\` integer DEFAULT false;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_team_grid\` ADD \`group_by_role\` integer DEFAULT false;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_reports_archive\` ADD \`show_filter_bar\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_media_gallery\` ADD \`populate_by\` text DEFAULT 'manual';`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_donation_channels\` ADD \`show_faqs\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_donation_channels\` ADD \`impact_tiers_heading\` text DEFAULT 'What Your Generosity Funds';`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_donation_channels\` ADD \`manual_channels_heading\` text DEFAULT 'Direct Transfer & International Channels';`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_donation_channels\` ADD \`faqs_heading\` text DEFAULT 'Donation Frequently Asked Questions';`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_latest_news\` ADD \`enable_filters_and_pagination\` integer DEFAULT false;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_team_grid\` ADD \`group_by_role\` integer DEFAULT false;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_reports_archive\` ADD \`show_filter_bar\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`footer\` ADD \`cta_banner_enabled\` integer DEFAULT true;`)
  await db.run(sql`ALTER TABLE \`footer\` ADD \`cta_banner_heading\` text DEFAULT 'Help Us Fund Our Active Campaigns & Transform Lives Today';`)
  await db.run(sql`ALTER TABLE \`footer\` ADD \`cta_banner_body\` text DEFAULT 'Give directly toward Back-to-School scholarships, Orphanage feeding, Clean Water, Sanitary Pads, or Women''s Empowerment via CamerPay, PayPal, or Bank Transfer.';`)
  await db.run(sql`ALTER TABLE \`footer\` ADD \`cta_banner_primary_label\` text DEFAULT 'Donate Now';`)
  await db.run(sql`ALTER TABLE \`footer\` ADD \`cta_banner_primary_url\` text DEFAULT '/donate';`)
  await db.run(sql`ALTER TABLE \`footer\` ADD \`cta_banner_secondary_label\` text DEFAULT 'Join as Volunteer';`)
  await db.run(sql`ALTER TABLE \`footer\` ADD \`cta_banner_secondary_url\` text DEFAULT '/volunteer';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`pages_blocks_volunteer_section_highlights\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_volunteer_section\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_contact_section\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_volunteer_section_highlights\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_volunteer_section\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_contact_section\`;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_media_gallery\` DROP COLUMN \`populate_by\`;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_donation_channels\` DROP COLUMN \`show_faqs\`;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_donation_channels\` DROP COLUMN \`impact_tiers_heading\`;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_donation_channels\` DROP COLUMN \`manual_channels_heading\`;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_donation_channels\` DROP COLUMN \`faqs_heading\`;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_latest_news\` DROP COLUMN \`enable_filters_and_pagination\`;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_team_grid\` DROP COLUMN \`group_by_role\`;`)
  await db.run(sql`ALTER TABLE \`pages_blocks_reports_archive\` DROP COLUMN \`show_filter_bar\`;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_media_gallery\` DROP COLUMN \`populate_by\`;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_donation_channels\` DROP COLUMN \`show_faqs\`;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_donation_channels\` DROP COLUMN \`impact_tiers_heading\`;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_donation_channels\` DROP COLUMN \`manual_channels_heading\`;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_donation_channels\` DROP COLUMN \`faqs_heading\`;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_latest_news\` DROP COLUMN \`enable_filters_and_pagination\`;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_team_grid\` DROP COLUMN \`group_by_role\`;`)
  await db.run(sql`ALTER TABLE \`_pages_v_blocks_reports_archive\` DROP COLUMN \`show_filter_bar\`;`)
  await db.run(sql`ALTER TABLE \`footer\` DROP COLUMN \`cta_banner_enabled\`;`)
  await db.run(sql`ALTER TABLE \`footer\` DROP COLUMN \`cta_banner_heading\`;`)
  await db.run(sql`ALTER TABLE \`footer\` DROP COLUMN \`cta_banner_body\`;`)
  await db.run(sql`ALTER TABLE \`footer\` DROP COLUMN \`cta_banner_primary_label\`;`)
  await db.run(sql`ALTER TABLE \`footer\` DROP COLUMN \`cta_banner_primary_url\`;`)
  await db.run(sql`ALTER TABLE \`footer\` DROP COLUMN \`cta_banner_secondary_label\`;`)
  await db.run(sql`ALTER TABLE \`footer\` DROP COLUMN \`cta_banner_secondary_url\`;`)
}
