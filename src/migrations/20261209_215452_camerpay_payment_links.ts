import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`payload_folders_id\` integer,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`payload_folders_id\`) REFERENCES \`payload_folders\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_payload_locked_documents_rels\`("id", "order", "parent_id", "path", "payload_folders_id", "users_id") SELECT "id", "order", "parent_id", "path", "payload_folders_id", "users_id" FROM \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`ALTER TABLE \`__new_payload_locked_documents_rels\` RENAME TO \`payload_locked_documents_rels\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_payload_folders_id_idx\` ON \`payload_locked_documents_rels\` (\`payload_folders_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE TABLE \`__new_pages_blocks_programs_grid\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`eyebrow\` text DEFAULT 'Our Pillars of Action',
  	\`heading\` text DEFAULT 'Programs Transforming Lives',
  	\`subheading\` text,
  	\`populate_by\` text DEFAULT 'auto',
  	\`limit\` numeric DEFAULT 12,
  	\`show_category_filter\` integer DEFAULT true,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_pages_blocks_programs_grid\`("_order", "_parent_id", "_path", "id", "eyebrow", "heading", "subheading", "populate_by", "limit", "show_category_filter", "block_name") SELECT "_order", "_parent_id", "_path", "id", "eyebrow", "heading", "subheading", "populate_by", "limit", "show_category_filter", "block_name" FROM \`pages_blocks_programs_grid\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_programs_grid\`;`)
  await db.run(sql`ALTER TABLE \`__new_pages_blocks_programs_grid\` RENAME TO \`pages_blocks_programs_grid\`;`)
  await db.run(sql`CREATE INDEX \`pages_blocks_programs_grid_order_idx\` ON \`pages_blocks_programs_grid\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_programs_grid_parent_id_idx\` ON \`pages_blocks_programs_grid\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_programs_grid_path_idx\` ON \`pages_blocks_programs_grid\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`__new__pages_v_blocks_programs_grid\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`eyebrow\` text DEFAULT 'Our Pillars of Action',
  	\`heading\` text DEFAULT 'Programs Transforming Lives',
  	\`subheading\` text,
  	\`populate_by\` text DEFAULT 'auto',
  	\`limit\` numeric DEFAULT 12,
  	\`show_category_filter\` integer DEFAULT true,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new__pages_v_blocks_programs_grid\`("_order", "_parent_id", "_path", "id", "eyebrow", "heading", "subheading", "populate_by", "limit", "show_category_filter", "_uuid", "block_name") SELECT "_order", "_parent_id", "_path", "id", "eyebrow", "heading", "subheading", "populate_by", "limit", "show_category_filter", "_uuid", "block_name" FROM \`_pages_v_blocks_programs_grid\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_programs_grid\`;`)
  await db.run(sql`ALTER TABLE \`__new__pages_v_blocks_programs_grid\` RENAME TO \`_pages_v_blocks_programs_grid\`;`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_programs_grid_order_idx\` ON \`_pages_v_blocks_programs_grid\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_programs_grid_parent_id_idx\` ON \`_pages_v_blocks_programs_grid\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_programs_grid_path_idx\` ON \`_pages_v_blocks_programs_grid\` (\`_path\`);`)
  await db.run(sql`ALTER TABLE \`programs\` ADD \`camerpay_payment_link_url\` text;`)
  await db.run(sql`ALTER TABLE \`programs\` ADD \`camerpay_payment_link_code\` text;`)
  await db.run(sql`CREATE INDEX \`programs_camerpay_payment_link_code_idx\` ON \`programs\` (\`camerpay_payment_link_code\`);`)
  await db.run(sql`ALTER TABLE \`_programs_v\` ADD \`version_camerpay_payment_link_url\` text;`)
  await db.run(sql`ALTER TABLE \`_programs_v\` ADD \`version_camerpay_payment_link_code\` text;`)
  await db.run(sql`CREATE INDEX \`_programs_v_version_version_camerpay_payment_link_code_idx\` ON \`_programs_v\` (\`version_camerpay_payment_link_code\`);`)
  await db.run(sql`ALTER TABLE \`donation_settings\` ADD \`camerpay_payment_link_url\` text;`)
  await db.run(sql`ALTER TABLE \`donation_settings\` ADD \`camerpay_payment_link_code\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`programs_camerpay_payment_link_code_idx\`;`)
  await db.run(sql`ALTER TABLE \`programs\` DROP COLUMN \`camerpay_payment_link_url\`;`)
  await db.run(sql`ALTER TABLE \`programs\` DROP COLUMN \`camerpay_payment_link_code\`;`)
  await db.run(sql`DROP INDEX \`_programs_v_version_version_camerpay_payment_link_code_idx\`;`)
  await db.run(sql`ALTER TABLE \`_programs_v\` DROP COLUMN \`version_camerpay_payment_link_url\`;`)
  await db.run(sql`ALTER TABLE \`_programs_v\` DROP COLUMN \`version_camerpay_payment_link_code\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_pages_blocks_programs_grid\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`eyebrow\` text DEFAULT 'Our Pillars of Action',
  	\`heading\` text DEFAULT 'Programs Transforming Lives',
  	\`subheading\` text,
  	\`populate_by\` text DEFAULT 'auto',
  	\`limit\` numeric DEFAULT 8,
  	\`show_category_filter\` integer DEFAULT true,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`pages\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new_pages_blocks_programs_grid\`("_order", "_parent_id", "_path", "id", "eyebrow", "heading", "subheading", "populate_by", "limit", "show_category_filter", "block_name") SELECT "_order", "_parent_id", "_path", "id", "eyebrow", "heading", "subheading", "populate_by", "limit", "show_category_filter", "block_name" FROM \`pages_blocks_programs_grid\`;`)
  await db.run(sql`DROP TABLE \`pages_blocks_programs_grid\`;`)
  await db.run(sql`ALTER TABLE \`__new_pages_blocks_programs_grid\` RENAME TO \`pages_blocks_programs_grid\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`pages_blocks_programs_grid_order_idx\` ON \`pages_blocks_programs_grid\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_programs_grid_parent_id_idx\` ON \`pages_blocks_programs_grid\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`pages_blocks_programs_grid_path_idx\` ON \`pages_blocks_programs_grid\` (\`_path\`);`)
  await db.run(sql`CREATE TABLE \`__new__pages_v_blocks_programs_grid\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`_path\` text NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`eyebrow\` text DEFAULT 'Our Pillars of Action',
  	\`heading\` text DEFAULT 'Programs Transforming Lives',
  	\`subheading\` text,
  	\`populate_by\` text DEFAULT 'auto',
  	\`limit\` numeric DEFAULT 8,
  	\`show_category_filter\` integer DEFAULT true,
  	\`_uuid\` text,
  	\`block_name\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_pages_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`INSERT INTO \`__new__pages_v_blocks_programs_grid\`("_order", "_parent_id", "_path", "id", "eyebrow", "heading", "subheading", "populate_by", "limit", "show_category_filter", "_uuid", "block_name") SELECT "_order", "_parent_id", "_path", "id", "eyebrow", "heading", "subheading", "populate_by", "limit", "show_category_filter", "_uuid", "block_name" FROM \`_pages_v_blocks_programs_grid\`;`)
  await db.run(sql`DROP TABLE \`_pages_v_blocks_programs_grid\`;`)
  await db.run(sql`ALTER TABLE \`__new__pages_v_blocks_programs_grid\` RENAME TO \`_pages_v_blocks_programs_grid\`;`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_programs_grid_order_idx\` ON \`_pages_v_blocks_programs_grid\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_programs_grid_parent_id_idx\` ON \`_pages_v_blocks_programs_grid\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_pages_v_blocks_programs_grid_path_idx\` ON \`_pages_v_blocks_programs_grid\` (\`_path\`);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`pages_id\` integer REFERENCES pages(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`programs_id\` integer REFERENCES programs(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`posts_id\` integer REFERENCES posts(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`reports_id\` integer REFERENCES reports(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`categories_id\` integer REFERENCES categories(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`program_categories_id\` integer REFERENCES program_categories(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`team_members_id\` integer REFERENCES team_members(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`partners_id\` integer REFERENCES partners(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`testimonials_id\` integer REFERENCES testimonials(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`donations_id\` integer REFERENCES donations(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`volunteer_applications_id\` integer REFERENCES volunteer_applications(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`media_id\` integer REFERENCES media(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`documents_id\` integer REFERENCES documents(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`application_files_id\` integer REFERENCES application_files(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`redirects_id\` integer REFERENCES redirects(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`search_id\` integer REFERENCES search(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`forms_id\` integer REFERENCES forms(id);`)
  await db.run(sql`ALTER TABLE \`payload_locked_documents_rels\` ADD \`form_submissions_id\` integer REFERENCES form_submissions(id);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_pages_id_idx\` ON \`payload_locked_documents_rels\` (\`pages_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_programs_id_idx\` ON \`payload_locked_documents_rels\` (\`programs_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_posts_id_idx\` ON \`payload_locked_documents_rels\` (\`posts_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_reports_id_idx\` ON \`payload_locked_documents_rels\` (\`reports_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_categories_id_idx\` ON \`payload_locked_documents_rels\` (\`categories_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_program_categories_id_idx\` ON \`payload_locked_documents_rels\` (\`program_categories_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_team_members_id_idx\` ON \`payload_locked_documents_rels\` (\`team_members_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_partners_id_idx\` ON \`payload_locked_documents_rels\` (\`partners_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_testimonials_id_idx\` ON \`payload_locked_documents_rels\` (\`testimonials_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_donations_id_idx\` ON \`payload_locked_documents_rels\` (\`donations_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_volunteer_applications_id_idx\` ON \`payload_locked_documents_rels\` (\`volunteer_applications_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_documents_id_idx\` ON \`payload_locked_documents_rels\` (\`documents_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_application_files_id_idx\` ON \`payload_locked_documents_rels\` (\`application_files_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_redirects_id_idx\` ON \`payload_locked_documents_rels\` (\`redirects_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_search_id_idx\` ON \`payload_locked_documents_rels\` (\`search_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_forms_id_idx\` ON \`payload_locked_documents_rels\` (\`forms_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_form_submissions_id_idx\` ON \`payload_locked_documents_rels\` (\`form_submissions_id\`);`)
  await db.run(sql`ALTER TABLE \`donation_settings\` DROP COLUMN \`camerpay_payment_link_url\`;`)
  await db.run(sql`ALTER TABLE \`donation_settings\` DROP COLUMN \`camerpay_payment_link_code\`;`)
}
