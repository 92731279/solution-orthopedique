-- Schéma complet de départ (base vide). Remplace les anciennes migrations incrémentales de MedStore.

CREATE TYPE "AnnouncementKind" AS ENUM (
    'BANNER',
    'EVENT'
);

CREATE TYPE "Fulfillment" AS ENUM (
    'DELIVERY',
    'PICKUP'
);

CREATE TYPE "OrderStatus" AS ENUM (
    'PENDING',
    'PREPARING',
    'DELIVERED',
    'CANCELLED'
);

CREATE TYPE "PromoType" AS ENUM (
    'PERCENT',
    'FIXED'
);

CREATE TYPE "StockStatus" AS ENUM (
    'IN',
    'LOW',
    'ON_ORDER'
);

CREATE TABLE "AdminUser" (
    id text NOT NULL,
    email text NOT NULL,
    name text NOT NULL,
    "passwordHash" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE "Announcement" (
    id integer NOT NULL,
    kind "AnnouncementKind" NOT NULL,
    title text NOT NULL,
    text text NOT NULL,
    "linkUrl" text,
    "linkLabel" text,
    "startsAt" timestamp(3) without time zone,
    "endsAt" timestamp(3) without time zone,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE SEQUENCE "Announcement_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE "Announcement_id_seq" OWNED BY "Announcement".id;

CREATE TABLE "Category" (
    id integer NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    description text NOT NULL,
    image text NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL
);

CREATE SEQUENCE "Category_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE "Category_id_seq" OWNED BY "Category".id;

CREATE TABLE "Customer" (
    id text NOT NULL,
    email text NOT NULL,
    phone text NOT NULL,
    "firstName" text NOT NULL,
    "lastName" text NOT NULL,
    "passwordHash" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);

CREATE TABLE "CustomerAddress" (
    id integer NOT NULL,
    "customerId" text NOT NULL,
    label text NOT NULL,
    governorate text NOT NULL,
    city text NOT NULL,
    address text NOT NULL,
    "postalCode" text NOT NULL,
    "isDefault" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE SEQUENCE "CustomerAddress_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE "CustomerAddress_id_seq" OWNED BY "CustomerAddress".id;

CREATE TABLE "Order" (
    id text NOT NULL,
    number text NOT NULL,
    status "OrderStatus" DEFAULT 'PENDING'::"OrderStatus" NOT NULL,
    fulfillment "Fulfillment" NOT NULL,
    "customerName" text NOT NULL,
    phone text NOT NULL,
    email text NOT NULL,
    address text,
    city text,
    "postalCode" text,
    subtotal numeric(10,3) NOT NULL,
    "deliveryFee" numeric(10,3) NOT NULL,
    total numeric(10,3) NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    discount numeric(10,3) DEFAULT 0 NOT NULL,
    "promoCode" text,
    "customerId" text
);

CREATE TABLE "OrderItem" (
    id text NOT NULL,
    "orderId" text NOT NULL,
    "productId" text,
    name text NOT NULL,
    "unitPrice" numeric(10,3) NOT NULL,
    quantity integer NOT NULL,
    deducted integer DEFAULT 0 NOT NULL
);

CREATE TABLE "PasswordReset" (
    id integer NOT NULL,
    "customerId" text NOT NULL,
    "tokenHash" text NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "usedAt" timestamp(3) without time zone,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE SEQUENCE "PasswordReset_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE "PasswordReset_id_seq" OWNED BY "PasswordReset".id;

CREATE TABLE "Product" (
    id text NOT NULL,
    slug text NOT NULL,
    reference text NOT NULL,
    name text NOT NULL,
    brand text NOT NULL,
    short text NOT NULL,
    description text NOT NULL,
    price numeric(10,3) NOT NULL,
    "oldPrice" numeric(10,3),
    image text NOT NULL,
    stock "StockStatus" DEFAULT 'IN'::"StockStatus" NOT NULL,
    rating numeric(2,1) DEFAULT 0 NOT NULL,
    featured boolean DEFAULT false NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "sortOrder" integer DEFAULT 0 NOT NULL,
    specs jsonb DEFAULT '[]'::jsonb NOT NULL,
    "categoryId" integer NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    quantity integer DEFAULT 0 NOT NULL
);

CREATE TABLE "PromoCode" (
    id integer NOT NULL,
    code text NOT NULL,
    type "PromoType" NOT NULL,
    value numeric(10,3) NOT NULL,
    "minSubtotal" numeric(10,3) DEFAULT 0 NOT NULL,
    "startsAt" timestamp(3) without time zone,
    "endsAt" timestamp(3) without time zone,
    "maxUses" integer,
    "usedCount" integer DEFAULT 0 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE SEQUENCE "PromoCode_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE "PromoCode_id_seq" OWNED BY "PromoCode".id;

CREATE TABLE "StockAlert" (
    id integer NOT NULL,
    email text NOT NULL,
    "productId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE SEQUENCE "StockAlert_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

ALTER SEQUENCE "StockAlert_id_seq" OWNED BY "StockAlert".id;

ALTER TABLE ONLY "Announcement" ALTER COLUMN id SET DEFAULT nextval('"Announcement_id_seq"'::regclass);

ALTER TABLE ONLY "Category" ALTER COLUMN id SET DEFAULT nextval('"Category_id_seq"'::regclass);

ALTER TABLE ONLY "CustomerAddress" ALTER COLUMN id SET DEFAULT nextval('"CustomerAddress_id_seq"'::regclass);

ALTER TABLE ONLY "PasswordReset" ALTER COLUMN id SET DEFAULT nextval('"PasswordReset_id_seq"'::regclass);

ALTER TABLE ONLY "PromoCode" ALTER COLUMN id SET DEFAULT nextval('"PromoCode_id_seq"'::regclass);

ALTER TABLE ONLY "StockAlert" ALTER COLUMN id SET DEFAULT nextval('"StockAlert_id_seq"'::regclass);

ALTER TABLE ONLY "AdminUser"
    ADD CONSTRAINT "AdminUser_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "Announcement"
    ADD CONSTRAINT "Announcement_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "Category"
    ADD CONSTRAINT "Category_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "CustomerAddress"
    ADD CONSTRAINT "CustomerAddress_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "Customer"
    ADD CONSTRAINT "Customer_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "OrderItem"
    ADD CONSTRAINT "OrderItem_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "Order"
    ADD CONSTRAINT "Order_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "PasswordReset"
    ADD CONSTRAINT "PasswordReset_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "Product"
    ADD CONSTRAINT "Product_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "PromoCode"
    ADD CONSTRAINT "PromoCode_pkey" PRIMARY KEY (id);

ALTER TABLE ONLY "StockAlert"
    ADD CONSTRAINT "StockAlert_pkey" PRIMARY KEY (id);

CREATE UNIQUE INDEX "AdminUser_email_key" ON "AdminUser" USING btree (email);

CREATE INDEX "Announcement_isActive_kind_idx" ON "Announcement" USING btree ("isActive", kind);

CREATE UNIQUE INDEX "Category_slug_key" ON "Category" USING btree (slug);

CREATE INDEX "CustomerAddress_customerId_idx" ON "CustomerAddress" USING btree ("customerId");

CREATE UNIQUE INDEX "Customer_email_key" ON "Customer" USING btree (email);

CREATE UNIQUE INDEX "Customer_phone_key" ON "Customer" USING btree (phone);

CREATE INDEX "Order_customerId_idx" ON "Order" USING btree ("customerId");

CREATE UNIQUE INDEX "Order_number_key" ON "Order" USING btree (number);

CREATE INDEX "PasswordReset_customerId_idx" ON "PasswordReset" USING btree ("customerId");

CREATE UNIQUE INDEX "PasswordReset_tokenHash_key" ON "PasswordReset" USING btree ("tokenHash");

CREATE UNIQUE INDEX "Product_reference_key" ON "Product" USING btree (reference);

CREATE UNIQUE INDEX "Product_slug_key" ON "Product" USING btree (slug);

CREATE UNIQUE INDEX "PromoCode_code_key" ON "PromoCode" USING btree (code);

CREATE UNIQUE INDEX "StockAlert_email_productId_key" ON "StockAlert" USING btree (email, "productId");

CREATE INDEX "StockAlert_productId_idx" ON "StockAlert" USING btree ("productId");

ALTER TABLE ONLY "CustomerAddress"
    ADD CONSTRAINT "CustomerAddress_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY "OrderItem"
    ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"(id) ON DELETE CASCADE;

ALTER TABLE ONLY "OrderItem"
    ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"(id) ON DELETE SET NULL;

ALTER TABLE ONLY "Order"
    ADD CONSTRAINT "Order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"(id) ON UPDATE CASCADE ON DELETE SET NULL;

ALTER TABLE ONLY "PasswordReset"
    ADD CONSTRAINT "PasswordReset_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE ONLY "Product"
    ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"(id);

ALTER TABLE ONLY "StockAlert"
    ADD CONSTRAINT "StockAlert_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"(id) ON UPDATE CASCADE ON DELETE CASCADE;
