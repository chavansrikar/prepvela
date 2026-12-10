CREATE TABLE "answer_keys" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"paper_id" uuid NOT NULL,
	"question_number" integer NOT NULL,
	"answer" text NOT NULL,
	"key_stage" text DEFAULT 'provisional' NOT NULL,
	"source_url" text NOT NULL,
	"dispute_flag" boolean DEFAULT false NOT NULL,
	"ambiguity_note" text
);
--> statement-breakpoint
CREATE TABLE "content_approval" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"content_type" text NOT NULL,
	"content_id" uuid NOT NULL,
	"submitted_by" uuid,
	"status" text DEFAULT 'pending' NOT NULL,
	"reviewer_id" uuid,
	"reviewed_at" timestamp with time zone,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "previous_year_papers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"exam_id" text NOT NULL,
	"year" integer NOT NULL,
	"exam_session" text DEFAULT 'main' NOT NULL,
	"paper_code" text,
	"source_url" text NOT NULL,
	"source_sha256" text NOT NULL,
	"subject_id" text,
	"total_questions" integer DEFAULT 180 NOT NULL,
	"status" text DEFAULT 'unverified' NOT NULL,
	"submitted_by" uuid,
	"verified_by" uuid,
	"retrieved_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "source_sha256" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "answer_key_version" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "exam_session" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "question_number" integer;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "set_code" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "shift" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "language" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "ocr_confidence" numeric;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "transcription_method" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "verified_by" uuid;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "verified_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "dispute_flag" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "ambiguity_note" text;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "license_note" text;--> statement-breakpoint
ALTER TABLE "answer_keys" ADD CONSTRAINT "answer_keys_paper_id_previous_year_papers_id_fk" FOREIGN KEY ("paper_id") REFERENCES "public"."previous_year_papers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_approval" ADD CONSTRAINT "content_approval_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_approval" ADD CONSTRAINT "content_approval_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "previous_year_papers" ADD CONSTRAINT "previous_year_papers_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "previous_year_papers" ADD CONSTRAINT "previous_year_papers_verified_by_users_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_verified_by_users_id_fk" FOREIGN KEY ("verified_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;