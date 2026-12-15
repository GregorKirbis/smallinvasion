import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor');
  CREATE TYPE "public"."enum_pages_slug" AS ENUM('home', 'privacy');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_version_slug" AS ENUM('home', 'privacy');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_scenes_scene_id" AS ENUM('SCENE-01', 'SCENE-02', 'SCENE-03', 'SCENE-04', 'SCENE-05');
  CREATE TYPE "public"."enum_scenes_scene_code" AS ENUM('01', '02', '03', '04', '05');
  CREATE TYPE "public"."enum_scenes_anchor" AS ENUM('#scene-01', '#scene-02', '#scene-03', '#scene-04', '#scene-05');
  CREATE TYPE "public"."enum_scenes_heading_level" AS ENUM('h1', 'h2');
  CREATE TYPE "public"."enum_transmissions_source_trigger" AS ENUM('hud_transmit', 'scene_05', 'privacy_page', 'not_found');
  CREATE TYPE "public"."enum_transmissions_delivery_status" AS ENUM('pending', 'sent', 'failed');
  CREATE TYPE "public"."enum_transmissions_triage_status" AS ENUM('new', 'qualified', 'archived');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"is_decorative" boolean DEFAULT false,
  	"alt" varchar,
  	"caption" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_og_url" varchar,
  	"sizes_og_width" numeric,
  	"sizes_og_height" numeric,
  	"sizes_og_mime_type" varchar,
  	"sizes_og_filesize" numeric,
  	"sizes_og_filename" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" "enum_pages_slug",
  	"layout" jsonb,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_og_title" varchar,
  	"seo_og_description" varchar,
  	"seo_og_image_id" integer,
  	"seo_canonical_url" varchar,
  	"seo_no_index" boolean DEFAULT false,
  	"seo_no_follow" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" "enum__pages_v_version_slug",
  	"version_layout" jsonb,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_og_title" varchar,
  	"version_seo_og_description" varchar,
  	"version_seo_og_image_id" integer,
  	"version_seo_canonical_url" varchar,
  	"version_seo_no_index" boolean DEFAULT false,
  	"version_seo_no_follow" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "scenes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"scene_id" "enum_scenes_scene_id" NOT NULL,
  	"order" numeric NOT NULL,
  	"scene_code" "enum_scenes_scene_code" NOT NULL,
  	"anchor" "enum_scenes_anchor" NOT NULL,
  	"phase_name" varchar NOT NULL,
  	"heading_level" "enum_scenes_heading_level" DEFAULT 'h2' NOT NULL,
  	"altitude_display" varchar NOT NULL,
  	"velocity_display" varchar NOT NULL,
  	"discipline_tag" varchar NOT NULL,
  	"headline" varchar NOT NULL,
  	"subline" varchar NOT NULL,
  	"cta_label" varchar,
  	"cta_kicker" varchar,
  	"sr_only_description" varchar NOT NULL,
  	"aria_label" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "transmissions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"sender_name" varchar NOT NULL,
  	"work_email" varchar NOT NULL,
  	"company_name" varchar NOT NULL,
  	"source_trigger" "enum_transmissions_source_trigger" DEFAULT 'hud_transmit' NOT NULL,
  	"mission_brief" varchar NOT NULL,
  	"gdpr_accepted" boolean DEFAULT false NOT NULL,
  	"submitted_at" timestamp(3) with time zone NOT NULL,
  	"delivery_status" "enum_transmissions_delivery_status" DEFAULT 'pending' NOT NULL,
  	"triage_status" "enum_transmissions_triage_status" DEFAULT 'new' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer,
  	"pages_id" integer,
  	"scenes_id" integer,
  	"transmissions_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "experience_config" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"studio_name" varchar DEFAULT 'SMALLINVASION' NOT NULL,
  	"studio_tagline" varchar DEFAULT 'Making a Big Impact' NOT NULL,
  	"established_year" numeric DEFAULT 2022 NOT NULL,
  	"canonical_domain" varchar DEFAULT 'https://smallinvasion.com' NOT NULL,
  	"public_contact_email" varchar DEFAULT 'signal@smallinvasion.com' NOT NULL,
  	"legal_entity_details" varchar DEFAULT 'SMALLINVASION Creative Engineering Studio · Est. 2022' NOT NULL,
  	"default_audio_muted" boolean DEFAULT true NOT NULL,
  	"preloader_status_label" varchar DEFAULT 'CALIBRATING STAGE' NOT NULL,
  	"preloader_short_status_label" varchar DEFAULT 'CAL //' NOT NULL,
  	"preloader_ready_label" varchar DEFAULT 'STAGE READY' NOT NULL,
  	"preloader_aria_label" varchar DEFAULT 'Initializing 3D spatial experience' NOT NULL,
  	"hud_top_left_logo_alt" varchar DEFAULT 'SMALLINVASION wordmark' NOT NULL,
  	"hud_top_left_return_home_aria_label" varchar DEFAULT 'SMALLINVASION — Making a Big Impact. Return to launchpad (0 km)' NOT NULL,
  	"hud_top_right_sound_muted_label" varchar DEFAULT 'SOUND: OFF' NOT NULL,
  	"hud_top_right_sound_active_label" varchar DEFAULT 'SOUND: ON' NOT NULL,
  	"hud_top_right_sound_mute_aria_label" varchar DEFAULT 'Mute procedural spatial audio soundtrack' NOT NULL,
  	"hud_top_right_sound_unmute_aria_label" varchar DEFAULT 'Enable procedural spatial audio soundtrack (currently muted)' NOT NULL,
  	"hud_top_right_transmit_label" varchar DEFAULT 'TRANSMIT' NOT NULL,
  	"hud_top_right_transmit_aria_label" varchar DEFAULT 'Open direct studio transmission terminal' NOT NULL,
  	"hud_bottom_left_altitude_prefix" varchar DEFAULT 'ALT:' NOT NULL,
  	"hud_bottom_left_velocity_prefix" varchar DEFAULT 'VEL:' NOT NULL,
  	"hud_bottom_left_companion_code" varchar DEFAULT 'CREW // 01' NOT NULL,
  	"hud_bottom_right_nav_aria_label" varchar DEFAULT 'Flight altitude scenes navigation' NOT NULL,
  	"hud_bottom_right_keyboard_hint" varchar DEFAULT 'SCROLL OR ↑↓ TO NAVIGATE' NOT NULL,
  	"hud_bottom_right_phase_counter_separator" varchar DEFAULT '//' NOT NULL,
  	"transmit_terminal_eyebrow" varchar DEFAULT 'SMALLINVASION // DIRECT UPLINK' NOT NULL,
  	"transmit_terminal_heading" varchar DEFAULT 'INITIATE TRANSMISSION' NOT NULL,
  	"transmit_terminal_subline" varchar DEFAULT 'Share your technical scope and target launch window. Direct line to senior engineers.' NOT NULL,
  	"transmit_terminal_close_label" varchar DEFAULT 'CLOSE [ ESC ]' NOT NULL,
  	"transmit_terminal_close_aria_label" varchar DEFAULT 'Close transmission terminal' NOT NULL,
  	"transmit_terminal_fields_sender_name_label" varchar DEFAULT 'YOUR NAME' NOT NULL,
  	"transmit_terminal_fields_sender_name_placeholder" varchar DEFAULT 'Elena Vance' NOT NULL,
  	"transmit_terminal_fields_sender_name_validation_error" varchar DEFAULT 'Enter your name (2 to 80 characters).' NOT NULL,
  	"transmit_terminal_fields_work_email_label" varchar DEFAULT 'WORK EMAIL' NOT NULL,
  	"transmit_terminal_fields_work_email_placeholder" varchar DEFAULT 'elena@company.com' NOT NULL,
  	"transmit_terminal_fields_work_email_validation_error" varchar DEFAULT 'Enter a valid work email address.' NOT NULL,
  	"transmit_terminal_fields_company_name_label" varchar DEFAULT 'COMPANY OR STUDIO' NOT NULL,
  	"transmit_terminal_fields_company_name_placeholder" varchar DEFAULT 'Orbital Systems Inc.' NOT NULL,
  	"transmit_terminal_fields_company_name_validation_error" varchar DEFAULT 'Enter your company or organization name.' NOT NULL,
  	"transmit_terminal_fields_mission_brief_label" varchar DEFAULT 'MISSION BRIEF' NOT NULL,
  	"transmit_terminal_fields_mission_brief_placeholder" varchar DEFAULT 'Outline your product goals, architecture stack (WebGL, SaaS, AI), and target timeline.' NOT NULL,
  	"transmit_terminal_fields_mission_brief_validation_error" varchar DEFAULT 'Describe your scope in at least 10 characters.' NOT NULL,
  	"transmit_terminal_fields_gdpr_accepted_label" varchar DEFAULT 'I consent to SMALLINVASION processing these details to respond to my inquiry.' NOT NULL,
  	"transmit_terminal_fields_gdpr_accepted_privacy_link_label" varchar DEFAULT 'Privacy Policy' NOT NULL,
  	"transmit_terminal_fields_gdpr_accepted_privacy_href" varchar DEFAULT '/privacy' NOT NULL,
  	"transmit_terminal_fields_gdpr_accepted_validation_error" varchar DEFAULT 'Confirm data processing consent before transmitting.' NOT NULL,
  	"transmit_terminal_actions_submit_idle" varchar DEFAULT 'SEND COORDINATES' NOT NULL,
  	"transmit_terminal_actions_submit_pending" varchar DEFAULT 'TRANSMITTING...' NOT NULL,
  	"transmit_terminal_actions_retry" varchar DEFAULT 'RETRY TRANSMISSION' NOT NULL,
  	"transmit_terminal_actions_return_to_orbit" varchar DEFAULT 'RETURN TO ORBIT' NOT NULL,
  	"transmit_terminal_states_success_eyebrow" varchar DEFAULT 'UPLINK CONFIRMED' NOT NULL,
  	"transmit_terminal_states_success_heading" varchar DEFAULT 'SIGNAL RECEIVED' NOT NULL,
  	"transmit_terminal_states_success_body" varchar DEFAULT 'Your coordinates are logged with the SMALLINVASION engineering desk. A senior lead will respond directly.' NOT NULL,
  	"transmit_terminal_states_error_banner" varchar DEFAULT 'Signal interrupted before logging. Retry transmission or email our desk directly.' NOT NULL,
  	"transmit_terminal_direct_dispatch_prefix" varchar DEFAULT 'Direct engineering dispatch:' NOT NULL,
  	"transmit_terminal_zero_captcha_note" varchar DEFAULT 'Zero CAPTCHA' NOT NULL,
  	"accessibility_skip_to_mirror_label" varchar DEFAULT 'Skip 3D stage and read studio overview' NOT NULL,
  	"accessibility_reduced_motion_badge" varchar DEFAULT 'REDUCED MOTION ACTIVE — STEP TRANSITIONS ENABLED' NOT NULL,
  	"accessibility_keyboard_help" varchar DEFAULT 'Use Up/Down arrow keys or scene selectors to move between altitudes. Press Escape to close dialogs.' NOT NULL,
  	"accessibility_semantic_mirror_aria_label" varchar DEFAULT 'SMALLINVASION — Spatial Creative Engineering Experience' NOT NULL,
  	"accessibility_privacy_mirror_link_label" varchar DEFAULT 'Privacy Policy and Data Handling' NOT NULL,
  	"system_pages_not_found_eyebrow" varchar DEFAULT 'TELEMETRY ERROR // 404' NOT NULL,
  	"system_pages_not_found_status_code_label" varchar DEFAULT 'STATUS // 404' NOT NULL,
  	"system_pages_not_found_heading" varchar DEFAULT 'SIGNAL OUT OF RANGE' NOT NULL,
  	"system_pages_not_found_subline" varchar DEFAULT 'The requested coordinates do not exist on this trajectory.' NOT NULL,
  	"system_pages_not_found_primary_cta" varchar DEFAULT 'RETURN TO LAUNCHPAD' NOT NULL,
  	"system_pages_not_found_secondary_cta" varchar DEFAULT 'OPEN TRANSMISSION TERMINAL' NOT NULL,
  	"system_pages_privacy_nav_eyebrow" varchar DEFAULT 'LEGAL TELEMETRY // GDPR & ZEPT' NOT NULL,
  	"system_pages_privacy_nav_return_cta" varchar DEFAULT 'RETURN TO LAUNCHPAD' NOT NULL,
  	"system_pages_privacy_nav_transmit_cta" varchar DEFAULT 'OPEN TRANSMISSION TERMINAL' NOT NULL,
  	"system_pages_alert_banner_dismiss_aria_label" varchar DEFAULT 'Dismiss status notification' NOT NULL,
  	"svg_labels_logo_title" varchar DEFAULT 'SMALLINVASION — Making a Big Impact' NOT NULL,
  	"svg_labels_logo_description" varchar DEFAULT 'Production responsive wordmark for SMALLINVASION engineered for light and dark spatial scenes.' NOT NULL,
  	"svg_labels_mascot_title" varchar DEFAULT 'SMALLINVASION Crew Mascot — Rigged HUD Companion' NOT NULL,
  	"svg_labels_mascot_description" varchar DEFAULT 'Multi-layer rigged vector mascot companion in the bottom-left HUD telemetry corner.' NOT NULL,
  	"svg_labels_mission_patch_title" varchar DEFAULT 'SMALLINVASION Rocket Hull Mission Emblem — SI-01 // CREW' NOT NULL,
  	"svg_labels_mission_patch_description" varchar DEFAULT 'Tactical mission service hatch emblem with centered crew mascot and SI-01 designation.' NOT NULL,
  	"svg_labels_sound_wave_title" varchar DEFAULT 'Spatial Audio Waveform Indicator' NOT NULL,
  	"svg_labels_sound_wave_description" varchar DEFAULT 'Audio telemetry icon indicating muted silence baseline or active harmonic bars.' NOT NULL,
  	"svg_labels_transmit_icon_title" varchar DEFAULT 'Direct Uplink Transmit Vector Icon' NOT NULL,
  	"svg_labels_transmit_icon_description" varchar DEFAULT 'Telemetry transmission vector featuring an open calibration bracket and directional signal beam.' NOT NULL,
  	"svg_labels_reticle_title" varchar DEFAULT 'Tactical HUD Calibration Reticle' NOT NULL,
  	"svg_labels_reticle_description" varchar DEFAULT 'Precision aerospace calibration reticle for HUD alignment and the transmission terminal header.' NOT NULL,
  	"svg_labels_phase_markers_title" varchar DEFAULT 'Five-Altitude Flight Phase Markers' NOT NULL,
  	"svg_labels_phase_markers_description" varchar DEFAULT 'Vertical tactical altitude track representing five spatial scenes from Launchpad to The Signal.' NOT NULL,
  	"default_seo_meta_title" varchar DEFAULT 'SMALLINVASION — Creative Engineering, WebGL & AI Studio' NOT NULL,
  	"default_seo_meta_description" varchar DEFAULT 'SMALLINVASION is a creative engineering studio (est. 2022) building spatial WebGL flagships, SaaS architecture, and interactive AI systems.' NOT NULL,
  	"default_seo_og_title" varchar DEFAULT 'SMALLINVASION — Making a Big Impact',
  	"default_seo_og_description" varchar DEFAULT 'Creative engineering studio built for category breakthroughs. Spatial WebGL flagships, zero-bloat SaaS architecture, and interactive AI systems.',
  	"default_seo_og_image_id" integer,
  	"default_seo_canonical_url" varchar DEFAULT 'https://smallinvasion.com',
  	"default_seo_no_index" boolean DEFAULT false,
  	"default_seo_no_follow" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_seo_og_image_id_media_id_fk" FOREIGN KEY ("version_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_scenes_fk" FOREIGN KEY ("scenes_id") REFERENCES "public"."scenes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_transmissions_fk" FOREIGN KEY ("transmissions_id") REFERENCES "public"."transmissions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_config" ADD CONSTRAINT "experience_config_default_seo_og_image_id_media_id_fk" FOREIGN KEY ("default_seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_og_sizes_og_filename_idx" ON "media" USING btree ("sizes_og_filename");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_seo_seo_og_image_idx" ON "pages" USING btree ("seo_og_image_id");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_seo_version_seo_og_image_idx" ON "_pages_v" USING btree ("version_seo_og_image_id");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_autosave_idx" ON "_pages_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "scenes_scene_id_idx" ON "scenes" USING btree ("scene_id");
  CREATE UNIQUE INDEX "scenes_order_idx" ON "scenes" USING btree ("order");
  CREATE INDEX "scenes_updated_at_idx" ON "scenes" USING btree ("updated_at");
  CREATE INDEX "scenes_created_at_idx" ON "scenes" USING btree ("created_at");
  CREATE INDEX "transmissions_updated_at_idx" ON "transmissions" USING btree ("updated_at");
  CREATE INDEX "transmissions_created_at_idx" ON "transmissions" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_scenes_id_idx" ON "payload_locked_documents_rels" USING btree ("scenes_id");
  CREATE INDEX "payload_locked_documents_rels_transmissions_id_idx" ON "payload_locked_documents_rels" USING btree ("transmissions_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "experience_config_default_seo_default_seo_og_image_idx" ON "experience_config" USING btree ("default_seo_og_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "scenes" CASCADE;
  DROP TABLE "transmissions" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "experience_config" CASCADE;
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_pages_slug";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_version_slug";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum_scenes_scene_id";
  DROP TYPE "public"."enum_scenes_scene_code";
  DROP TYPE "public"."enum_scenes_anchor";
  DROP TYPE "public"."enum_scenes_heading_level";
  DROP TYPE "public"."enum_transmissions_source_trigger";
  DROP TYPE "public"."enum_transmissions_delivery_status";
  DROP TYPE "public"."enum_transmissions_triage_status";`)
}
