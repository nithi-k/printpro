<?php
/**
 * Rock Alarm 2027 official merch → WooCommerce (run with: wp eval-file ra27-products.php <image-dir>)
 * Products are published but tagged "Coming Soon" with every size out of stock, so they show on
 * the shop and cannot be ordered. Re-running skips products that already exist (matched by slug).
 */
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

$dir = rtrim($args[0] ?? '/tmp/ra27', '/');
$cat = get_term_by('slug', 'rock-alarm-2027', 'product_cat');
if (!$cat) { WP_CLI::error('category rock-alarm-2027 missing'); }

function term_id($tax, $name) {
  $t = get_term_by('name', $name, $tax);
  if ($t) return (int) $t->term_id;
  $r = wp_insert_term($name, $tax);
  if (is_wp_error($r)) WP_CLI::error("$tax/$name: " . $r->get_error_message());
  return (int) $r['term_id'];
}
function attr($tax, array $names, $variation) {
  $a = new WC_Product_Attribute();
  $a->set_id(wc_attribute_taxonomy_id_by_name($tax));
  $a->set_name($tax);
  $a->set_options(array_map(fn($n) => term_id($tax, $n), $names));
  $a->set_visible(true);
  $a->set_variation($variation);
  return $a;
}
function image($dir, $file, $title) {
  $existing = get_posts(['post_type' => 'attachment', 'name' => sanitize_title($file), 'numberposts' => 1, 'fields' => 'ids']);
  if ($existing) return (int) $existing[0];
  if (!file_exists("$dir/$file.jpg")) { WP_CLI::warning("missing image $file.jpg"); return 0; }
  $tmp = wp_tempnam($file);
  copy("$dir/$file.jpg", $tmp);
  $id = media_handle_sideload(['name' => "$file.jpg", 'tmp_name' => $tmp], 0, $title);
  if (is_wp_error($id)) WP_CLI::error("$file: " . $id->get_error_message());
  return (int) $id;
}
function chart(array $rows) {
  $h = '<table><thead><tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr></thead><tbody>';
  foreach ($rows as [$s, $c, $l]) $h .= "<tr><td>$s</td><td>$c</td><td>$l</td></tr>";
  return $h . '</tbody></table>';
}

$regular = [['S','36 ¼','26 ½'],['M','38 ½','27 ¼'],['L','41','28 ¾'],['XL','43 ¼','29 ½'],['2XL','45 ¾','30 ¼'],['3XL','48','31 ½'],['4XL','51 ¼','32 ¾'],['5XL','55','33 ½']];
$fade    = [['M','42','27'],['L','44','27'],['XL','48','28'],['2XL','50','30'],['3XL','52','31'],['4XL','54','32 ½']];
$regSizes  = array_column($regular, 0);
$fadeSizes = array_column($fade, 0);
$by = 'Rock Alarm Festival 2027 official merchandise · Printed by PrintPro';

$items = [
  ['rock-alarm-2027-ra01-black-tee', 'RA01 Black Tee — Into the Wasteland', 690, 'Regular', $regSizes, $regular, 'ra01-black-regular-tee',
    'Black regular-fit tee. Full-colour "Into the Wasteland" artwork on the front and the festival line-up on the back, DTG (direct-to-garment) printed.'],
  ['rock-alarm-2027-ra02-snow-fade-wordmark', 'RA02 Black Snow Fade Tee — Wordmark', 690, 'Snow Fade', $fadeSizes, $fade, 'ra02-black-snow-fade-wordmark',
    'Black snow-fade washed tee with the Rock Alarm Festival 2027 wordmark. Front print only.'],
  ['rock-alarm-2027-ra03-snow-fade-ra-logo', 'RA03 Black Snow Fade Tee — RA Logo', 690, 'Snow Fade', $fadeSizes, $fade, 'ra03-black-snow-fade-ra',
    'Black snow-fade washed tee with the RA logo. Front print only.'],
  ['rock-alarm-2027-ra04-black-tee-wordmark', 'RA04 Black Tee — Wordmark', 590, 'Regular', $regSizes, $regular, 'ra04-black-regular-wordmark',
    'Black regular-fit tee with the Rock Alarm Festival 2027 wordmark. Front print only.'],
  ['rock-alarm-2027-ra05-black-tee-ra-logo', 'RA05 Black Tee — RA Logo', 590, 'Regular', $regSizes, $regular, 'ra05-black-regular-ra',
    'Black regular-fit tee with the RA logo. Front print only.'],
  ['rock-alarm-2027-ra06-white-tee-wordmark', 'RA06 White Tee — Wordmark', 590, 'Regular', $regSizes, $regular, 'ra06-white-regular-wordmark',
    'White regular-fit tee with the Rock Alarm Festival 2027 wordmark. Front print only.'],
  ['rock-alarm-2027-ra07-white-tee-ra-logo', 'RA07 White Tee — RA Logo', 590, 'Regular', $regSizes, $regular, 'ra07-white-regular-ra',
    'White regular-fit tee with the RA logo. Front print only.'],
  ['rock-alarm-2027-ra-cap', 'Original "Rock Alarm" RA Cap', 590, null, ['FREE SIZE'], null, 'ra-cap',
    'Black cap with the Rock Alarm Festival wordmark and RA logo.'],
];

// Size order in the shop follows the term "order" meta (custom ordering of the Size attribute)
foreach (['S','M','L','XL','2XL','3XL','4XL','5XL','FREE SIZE'] as $i => $s) update_term_meta(term_id('pa_size', $s), 'order', $i + 1);

$tag = term_id('product_tag', 'Coming Soon');
$order = 0;
foreach ($items as [$slug, $name, $price, $fit, $sizes, $rows, $img, $text]) {
  $order++;
  if (get_page_by_path($slug, OBJECT, 'product')) { WP_CLI::log("skip $slug (exists)"); continue; }
  $main = image($dir, $img, $name);
  $card = image($dir, "$img-card", "$name — size chart");

  $p = new WC_Product_Variable();
  $p->set_name($name);
  $p->set_slug($slug);
  $p->set_status('publish');
  $p->set_menu_order($order);
  $p->set_short_description($text);
  $p->set_description("<p>$text</p>" . ($rows ? '<p><strong>Size chart</strong></p>' . chart($rows) : '') . "<p>$by</p>");
  $p->set_category_ids([$cat->term_id]);
  $p->set_tag_ids([$tag]);
  $p->set_image_id($main);
  $p->set_gallery_image_ids(array_filter([$card]));
  $attrs = [attr('pa_size', $sizes, true), attr('pa_artist', ['Rock Alarm'], false)];
  if ($fit) $attrs[] = attr('pa_fit', [$fit], false);
  $p->set_attributes($attrs);
  $id = $p->save();

  foreach ($sizes as $s) {
    $v = new WC_Product_Variation();
    $v->set_parent_id($id);
    $v->set_attributes(['pa_size' => get_term(term_id('pa_size', $s), 'pa_size')->slug]);
    $v->set_regular_price((string) $price);
    $v->set_manage_stock(false);
    $v->set_stock_status('outofstock'); // not orderable until launch
    $v->save();
  }
  WC_Product_Variable::sync($id);
  WP_CLI::log("created $id $slug ($price THB, " . count($sizes) . ' sizes)');
}
WP_CLI::success('done');
