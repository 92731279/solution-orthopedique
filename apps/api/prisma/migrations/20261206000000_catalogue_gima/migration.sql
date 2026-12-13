-- Catégories à 3 niveaux
ALTER TABLE "Category" ADD COLUMN "parentId" INTEGER;
CREATE INDEX "Category_parentId_idx" ON "Category"("parentId");
ALTER TABLE "Category" ADD CONSTRAINT "Category_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Données officielles du produit
ALTER TABLE "Product"
  ADD COLUMN "supplierCode" TEXT,
  ADD COLUMN "ean" TEXT,
  ADD COLUMN "deviceClass" TEXT,
  ADD COLUMN "productType" TEXT,
  ADD COLUMN "cnd" TEXT,
  ADD COLUMN "rdm" TEXT,
  ADD COLUMN "paraf" TEXT,
  ADD COLUMN "gmdn" TEXT,
  ADD COLUMN "saleUnit" TEXT,
  ADD COLUMN "minOrder" TEXT,
  ADD COLUMN "catalogPage" INTEGER,
  ADD COLUMN "sourceUrl" TEXT,
  ADD COLUMN "priceOnRequest" BOOLEAN NOT NULL DEFAULT false;
CREATE UNIQUE INDEX "Product_supplierCode_key" ON "Product"("supplierCode");

-- Déclinaisons
CREATE TABLE "ProductVariant" (
  "id" SERIAL NOT NULL,
  "productId" TEXT NOT NULL,
  "group" TEXT NOT NULL DEFAULT '',
  "code" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "minOrder" TEXT,
  "attrs" JSONB NOT NULL DEFAULT '[]',
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ProductVariant_productId_code_key" ON "ProductVariant"("productId", "code");
CREATE INDEX "ProductVariant_productId_idx" ON "ProductVariant"("productId");
ALTER TABLE "ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Documents (Download Area)
CREATE TABLE "ProductDocument" (
  "id" SERIAL NOT NULL,
  "productId" TEXT NOT NULL,
  "kind" TEXT NOT NULL,
  "label" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "ProductDocument_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ProductDocument_productId_idx" ON "ProductDocument"("productId");
ALTER TABLE "ProductDocument" ADD CONSTRAINT "ProductDocument_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
