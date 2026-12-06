-- Run with Supabase read_query. Evaluates the CURRENT installed policies against
-- permitted and forbidden rows; no live records or sessions are changed.
WITH rules AS (
  SELECT * FROM pg_policies WHERE
    (schemaname = 'public' AND policyname IN (
      'Site settings are viewable by everyone', 'Anyone can read products',
      'Anyone can read product colors', 'Anyone can read color images')) OR
    (schemaname = 'storage' AND policyname IN (
      'Authenticated users can upload product images',
      'Authenticated users can update product images',
      'Authenticated users can delete product images'))
), cases AS (
  SELECT policyname, roles, schemaname,
    CASE tablename
      WHEN 'site_settings' THEN format(
        'SELECT bool_and((%s) IS NOT DISTINCT FROM expected) AS passed FROM (VALUES (''booking_phone'',true),(''og_image_url'',true),(''private_internal_setting'',false)) site_settings(setting_key,expected)', qual)
      WHEN 'products' THEN format(
        'SELECT bool_and((%s) IS NOT DISTINCT FROM expected) AS passed FROM (VALUES (true,true),(false,false),(NULL::boolean,false)) products(in_stock,expected)', qual)
      WHEN 'product_colors' THEN format(
        'WITH products(id,in_stock) AS (VALUES (1,true),(2,false)) SELECT bool_and((%s) IS NOT DISTINCT FROM expected) AS passed FROM (VALUES (1,true),(2,false),(3,false)) product_colors(product_id,expected)', qual)
      WHEN 'color_images' THEN format(
        'WITH products(id,in_stock) AS (VALUES (1,true),(2,false)), product_colors(id,product_id) AS (VALUES (10,1),(20,2)) SELECT bool_and((%s) IS NOT DISTINCT FROM expected) AS passed FROM (VALUES (10,true),(20,false),(30,false)) color_images(color_id,expected)', qual)
      WHEN 'objects' THEN format(
        'SELECT bool_and(coalesce((%s),false) IS NOT DISTINCT FROM expected) AS passed FROM (VALUES (''product-images'',''00000000-0000-0000-0000-000000000001'',true),(''product-images'',''00000000-0000-0000-0000-000000000002'',false),(''product-images'',NULL::text,false),(''other-bucket'',''00000000-0000-0000-0000-000000000001'',false)) objects(bucket_id,owner_id,expected)',
        replace(CASE cmd WHEN 'INSERT' THEN with_check WHEN 'UPDATE' THEN '(' || qual || ') AND (' || with_check || ')' ELSE qual END,
          'auth.uid()', '''00000000-0000-0000-0000-000000000001''::uuid'))
    END AS test_query
  FROM rules
)
SELECT policyname,
  (xpath('/table/row/passed/text()', query_to_xml(test_query, true, false, '')))::text[] = ARRAY['true']
    AND (schemaname <> 'storage' OR roles = ARRAY['authenticated']::name[]) AS passed
FROM cases ORDER BY policyname;