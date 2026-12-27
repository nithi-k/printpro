<?php
/**
 * Rock Alarm 2027: set new product photos (studio PNG shots on a light background) as each product's main image.
 * The old main image (cropped from the merch card) is replaced; the size-chart card stays in the gallery.
 * Run: wp eval-file ra27-images.php <image-dir>   (files: <name>-studio.jpg). Safe to re-run.
 */
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';
$dir = rtrim($args[0] ?? '/tmp/ra27-images', '/');
$map = [
  'rock-alarm-2027-ra01-black-tee' => 'ra01-black-regular-tee',
  'rock-alarm-2027-ra02-snow-fade-wordmark' => 'ra02-black-snow-fade-wordmark',
  'rock-alarm-2027-ra03-snow-fade-ra-logo' => 'ra03-black-snow-fade-ra',
  'rock-alarm-2027-ra04-black-tee-wordmark' => 'ra04-black-regular-wordmark',
  'rock-alarm-2027-ra05-black-tee-ra-logo' => 'ra05-black-regular-ra',
  'rock-alarm-2027-ra06-white-tee-wordmark' => 'ra06-white-regular-wordmark',
  'rock-alarm-2027-ra07-white-tee-ra-logo' => 'ra07-white-regular-ra',
  'rock-alarm-2027-ra-cap' => 'ra-cap',
];
foreach ($map as $slug => $img) {
  $post = get_page_by_path($slug, OBJECT, 'product');
  if (!$post) { WP_CLI::warning("no product $slug"); continue; }
  $file = "$img-studio";
  $found = get_posts(['post_type' => 'attachment', 'name' => sanitize_title($file), 'numberposts' => 1, 'fields' => 'ids']);
  if ($found) { $id = (int) $found[0]; }
  else {
    if (!file_exists("$dir/$file.jpg")) { WP_CLI::warning("missing $file.jpg"); continue; }
    $tmp = wp_tempnam($file); copy("$dir/$file.jpg", $tmp);
    $id = media_handle_sideload(['name' => "$file.jpg", 'tmp_name' => $tmp], $post->ID, get_the_title($post));
    if (is_wp_error($id)) { WP_CLI::warning("$file: " . $id->get_error_message()); continue; }
  }
  $p = wc_get_product($post->ID);
  $old = (int) $p->get_image_id();
  if ($old === $id) { WP_CLI::log("same $slug"); continue; }
  $gallery = array_values(array_filter($p->get_gallery_image_ids(), fn($g) => $g && $g !== $id && $g !== $old));
  $p->set_image_id($id);
  $p->set_gallery_image_ids($gallery);
  $p->save();
  WP_CLI::log("updated $slug → image $id, gallery " . implode(',', $gallery));
}
WP_CLI::success('done');
