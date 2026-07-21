-- =========================================================
-- Storage bucket for product photos uploaded from the admin
-- dashboard. Public can view (needed to show images on the
-- site), only admins can upload/replace/delete.
-- =========================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "product_images_public_read" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-images');

CREATE POLICY "product_images_admin_write" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'product-images' AND is_admin());

CREATE POLICY "product_images_admin_update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'product-images' AND is_admin());

CREATE POLICY "product_images_admin_delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'product-images' AND is_admin());

-- Admins can also manage social links & general settings (contact info etc.)
CREATE POLICY "social_links_admin_write" ON social_links
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "settings_admin_write" ON settings
  FOR ALL USING (is_admin()) WITH CHECK (is_admin());
