CREATE TABLE "public"."categories" (
  "id" INTEGER NOT NULL,
  "title" VARCHAR(200) NULL,
  "dc" TIMESTAMP NULL,
  "dm" TIMESTAMP NULL,
  "icon" VARCHAR(20) NULL,
  "color" VARCHAR(20) NULL,
  "env_id" INTEGER NOT NULL DEFAULT 0 ,
  CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "public"."envs" (
  "id" INTEGER NOT NULL,
  "name" VARCHAR(100) NULL,
  "owner_id" INTEGER NULL,
  CONSTRAINT "pk_id" PRIMARY KEY ("id")
);
CREATE TABLE "public"."movements" (
  "id" INTEGER NOT NULL,
  "owner_id" INTEGER NOT NULL,
  "amount" NUMERIC(12,2) NOT NULL,
  "date" TIMESTAMP NOT NULL,
  "is_outcome" BOOLEAN NOT NULL,
  "category_id" INTEGER NOT NULL,
  "dc" TIMESTAMP NOT NULL,
  "dm" TIMESTAMP NOT NULL,
  "uc" INTEGER NOT NULL,
  "um" INTEGER NOT NULL,
  "title" VARCHAR(250) NULL,
  CONSTRAINT "movements_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "public"."users" (
  "id" INTEGER NOT NULL,
  "username" VARCHAR(100) NULL,
  "password" VARCHAR(512) NULL,
  "profile_pic" VARCHAR(10485760) NULL,
  "dc" TIMESTAMP NULL,
  "dm" TIMESTAMP NULL,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);
ALTER TABLE "public"."envs" ADD CONSTRAINT "envs_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "public"."users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."movements" ADD CONSTRAINT "fk_uc" FOREIGN KEY ("uc") REFERENCES "public"."users" ("id") ON DELETE NO ACTION ON UPDATE CASCADE;
ALTER TABLE "public"."movements" ADD CONSTRAINT "fk_um" FOREIGN KEY ("um") REFERENCES "public"."users" ("id") ON DELETE NO ACTION ON UPDATE CASCADE;
ALTER TABLE "public"."movements" ADD CONSTRAINT "movements_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "public"."categories" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "public"."movements" ADD CONSTRAINT "movements_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "public"."users" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

;
ALTER TABLE users
  ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY;
