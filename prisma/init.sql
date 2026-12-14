-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE IF NOT EXISTS "t_admin" (
    "uid" VARCHAR(32) NOT NULL,
    "user_name" VARCHAR(255) NOT NULL,
    "pass_word" VARCHAR(255) NOT NULL,
    "nick_name" VARCHAR(255),
    "avatar" VARCHAR(512),
    "email" VARCHAR(120),
    "gender" VARCHAR(1),
    "birthday" DATE,
    "mobile" VARCHAR(20),
    "summary" VARCHAR(500),
    "login_count" INTEGER NOT NULL DEFAULT 0,
    "last_login_time" TIMESTAMP(3),
    "last_login_ip" VARCHAR(50),
    "status" INTEGER NOT NULL DEFAULT 1,
    "create_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" TIMESTAMP(3) NOT NULL,
    "qq_number" VARCHAR(255),
    "we_chat" VARCHAR(255),
    "occupation" VARCHAR(255),
    "github" VARCHAR(255),
    "gitee" VARCHAR(255),
    "person_resume" TEXT,

    CONSTRAINT "t_admin_pkey" PRIMARY KEY ("uid")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "t_blog" (
    "oid" SERIAL NOT NULL,
    "uid" VARCHAR(32) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "summary" VARCHAR(500),
    "content" TEXT,
    "tag_uid" VARCHAR(512),
    "click_count" INTEGER NOT NULL DEFAULT 0,
    "cover_url" TEXT,
    "status" INTEGER NOT NULL DEFAULT 1,
    "create_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" TIMESTAMP(3) NOT NULL,
    "admin_uid" VARCHAR(32),
    "is_original" VARCHAR(1) NOT NULL DEFAULT '1',
    "author" VARCHAR(255),
    "articles_part" VARCHAR(255),
    "blog_sort_uid" VARCHAR(32),
    "level" INTEGER NOT NULL DEFAULT 0,
    "is_publish" VARCHAR(1) NOT NULL DEFAULT '1',
    "sort" INTEGER NOT NULL DEFAULT 0,
    "type" INTEGER NOT NULL DEFAULT 0,
    "outside_link" TEXT,
    "copyright" TEXT,

    CONSTRAINT "t_blog_pkey" PRIMARY KEY ("oid")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "t_blog_sort" (
    "uid" VARCHAR(32) NOT NULL,
    "sort_name" VARCHAR(255) NOT NULL,
    "content" VARCHAR(500),
    "create_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" TIMESTAMP(3) NOT NULL,
    "status" INTEGER NOT NULL DEFAULT 1,
    "sort" INTEGER NOT NULL DEFAULT 0,
    "click_count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "t_blog_sort_pkey" PRIMARY KEY ("uid")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "t_tag" (
    "uid" VARCHAR(32) NOT NULL,
    "content" VARCHAR(1000) NOT NULL,
    "status" INTEGER NOT NULL DEFAULT 1,
    "click_count" INTEGER NOT NULL DEFAULT 0,
    "create_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" TIMESTAMP(3) NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "t_tag_pkey" PRIMARY KEY ("uid")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "t_link" (
    "uid" VARCHAR(32) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "summary" VARCHAR(500),
    "url" VARCHAR(1024) NOT NULL,
    "click_count" INTEGER NOT NULL DEFAULT 0,
    "create_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" TIMESTAMP(3) NOT NULL,
    "status" INTEGER NOT NULL DEFAULT 1,
    "sort" INTEGER NOT NULL DEFAULT 0,
    "link_status" INTEGER NOT NULL DEFAULT 1,
    "email" VARCHAR(255),

    CONSTRAINT "t_link_pkey" PRIMARY KEY ("uid")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "t_web_config" (
    "uid" VARCHAR(32) NOT NULL,
    "logo" VARCHAR(1024),
    "name" VARCHAR(255) NOT NULL,
    "summary" VARCHAR(500),
    "keyword" VARCHAR(500),
    "author" VARCHAR(255),
    "record_num" VARCHAR(255),
    "status" INTEGER NOT NULL DEFAULT 1,
    "create_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" TIMESTAMP(3) NOT NULL,
    "title" VARCHAR(255),
    "github" VARCHAR(255),
    "gitee" VARCHAR(255),
    "qq_number" VARCHAR(50),
    "qq_group" VARCHAR(50),
    "we_chat" VARCHAR(255),
    "email" VARCHAR(255),
    "show_list" VARCHAR(255),

    CONSTRAINT "t_web_config_pkey" PRIMARY KEY ("uid")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "t_web_navbar" (
    "uid" VARCHAR(96) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "navbar_level" INTEGER NOT NULL DEFAULT 1,
    "summary" VARCHAR(600),
    "parent_uid" VARCHAR(96),
    "url" VARCHAR(765) NOT NULL,
    "icon" VARCHAR(150),
    "is_show" INTEGER NOT NULL DEFAULT 1,
    "is_jump_external_url" INTEGER NOT NULL DEFAULT 0,
    "sort" INTEGER NOT NULL DEFAULT 0,
    "status" INTEGER NOT NULL DEFAULT 1,
    "create_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "t_web_navbar_pkey" PRIMARY KEY ("uid")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "t_sys_params" (
    "uid" VARCHAR(32) NOT NULL,
    "params_type" VARCHAR(1) NOT NULL DEFAULT '1',
    "params_name" VARCHAR(255),
    "params_key" VARCHAR(255) NOT NULL,
    "remark" VARCHAR(255),
    "params_value" VARCHAR(255),
    "status" INTEGER NOT NULL DEFAULT 1,
    "create_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" TIMESTAMP(3) NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "t_sys_params_pkey" PRIMARY KEY ("uid")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "t_subject" (
    "uid" VARCHAR(32) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "summary" VARCHAR(500),
    "cover_url" TEXT,
    "status" INTEGER NOT NULL DEFAULT 1,
    "sort" INTEGER NOT NULL DEFAULT 0,
    "click_count" INTEGER NOT NULL DEFAULT 0,
    "create_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "update_time" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "t_subject_pkey" PRIMARY KEY ("uid")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "t_subject_item" (
    "uid" VARCHAR(32) NOT NULL,
    "subject_uid" VARCHAR(32) NOT NULL,
    "blog_uid" VARCHAR(32) NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0,
    "status" INTEGER NOT NULL DEFAULT 1,
    "create_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "t_subject_item_pkey" PRIMARY KEY ("uid")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "t_web_visit" (
    "uid" VARCHAR(32) NOT NULL,
    "user_uid" VARCHAR(255),
    "ip" VARCHAR(255),
    "behavior" VARCHAR(255),
    "module_uid" VARCHAR(255),
    "other_data" VARCHAR(500),
    "status" INTEGER NOT NULL DEFAULT 1,
    "create_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "os" VARCHAR(255),
    "browser" VARCHAR(255),
    "ip_source" VARCHAR(255),

    CONSTRAINT "t_web_visit_pkey" PRIMARY KEY ("uid")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "t_blog_uid_key" ON "t_blog"("uid");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "t_blog_status_is_publish_create_time_idx" ON "t_blog"("status", "is_publish", "create_time");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "t_blog_blog_sort_uid_idx" ON "t_blog"("blog_sort_uid");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "t_blog_level_idx" ON "t_blog"("level");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "t_sys_params_params_key_key" ON "t_sys_params"("params_key");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "t_subject_item_subject_uid_idx" ON "t_subject_item"("subject_uid");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "t_web_visit_create_time_idx" ON "t_web_visit"("create_time");

