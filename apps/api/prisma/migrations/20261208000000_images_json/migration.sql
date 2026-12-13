-- Galerie de photos par produit et par article
ALTER TABLE "Product" ADD COLUMN "images" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "ProductVariant" ADD COLUMN "images" JSONB NOT NULL DEFAULT '[]';
