<?php
/**
 * PrintPro demo content — run once with:  wp eval-file seed.php
 * Images are read from SEED_IMAGES (defaults to /seed/images = the Next.js public/images folder).
 * Safe to run again: anything that already exists is skipped.
 */

if ( ! defined( 'ABSPATH' ) || ! class_exists( 'WooCommerce' ) ) {
	WP_CLI::error( 'Run inside WordPress with WooCommerce active.' );
}
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

$img_dir = getenv( 'SEED_IMAGES' ) ?: ( is_dir( '/seed-images' ) ? '/seed-images' : '/seed/images' );
$img_dir = rtrim( $img_dir, '/' );

/* ---------- helpers ---------- */

function pp_seed_image( $path, $title ) {
	global $wpdb;
	$existing = $wpdb->get_var( $wpdb->prepare( "SELECT post_id FROM {$wpdb->postmeta} WHERE meta_key = '_pp_seed_src' AND meta_value = %s LIMIT 1", basename( $path ) ) );
	if ( $existing ) {
		return (int) $existing;
	}
	if ( ! file_exists( $path ) ) {
		WP_CLI::warning( "Missing image: $path" );
		return 0;
	}
	$tmp = wp_tempnam( basename( $path ) );
	copy( $path, $tmp );
	$id = media_handle_sideload( array( 'name' => basename( $path ), 'tmp_name' => $tmp ), 0, $title );
	if ( is_wp_error( $id ) ) {
		WP_CLI::warning( $id->get_error_message() );
		return 0;
	}
	update_post_meta( $id, '_pp_seed_src', basename( $path ) );
	return (int) $id;
}

function pp_seed_attribute( $slug, $name, $terms ) {
	$taxonomy = wc_attribute_taxonomy_name( $slug );
	if ( ! wc_attribute_taxonomy_id_by_name( $slug ) ) {
		wc_create_attribute( array( 'name' => $name, 'slug' => $slug, 'type' => 'select', 'order_by' => 'menu_order' ) );
	}
	if ( ! taxonomy_exists( $taxonomy ) ) {
		register_taxonomy( $taxonomy, array( 'product' ), array( 'hierarchical' => false ) );
	}
	$ids = array();
	foreach ( $terms as $i => $term ) {
		$t = term_exists( $term, $taxonomy );
		if ( ! $t ) {
			$t = wp_insert_term( $term, $taxonomy );
			update_term_meta( $t['term_id'], 'order', $i );
		}
		$ids[ $term ] = (int) $t['term_id'];
	}
	return array( 'taxonomy' => $taxonomy, 'id' => wc_attribute_taxonomy_id_by_name( $slug ), 'terms' => $ids );
}

function pp_seed_post( $type, $title, $args = array() ) {
	$found = get_posts( array( 'post_type' => $type, 'title' => $title, 'post_status' => 'any', 'numberposts' => 1 ) );
	if ( $found ) {
		return 0;
	}
	return wp_insert_post( array_merge( array( 'post_type' => $type, 'post_title' => $title, 'post_status' => 'publish' ), $args ) );
}

/* ---------- store basics ---------- */

update_option( 'woocommerce_currency', 'THB' );
update_option( 'woocommerce_default_country', 'TH:TH-10' );
update_option( 'woocommerce_price_num_decimals', '2' );
update_option( 'woocommerce_coming_soon', 'no' );
update_option( 'woocommerce_store_pages_only', 'no' );
update_option( 'blogname', 'PrintPro' );
update_option( 'blogdescription', 'All in One Merch Solution' );
WP_CLI::log( 'Store set to THB / Thailand.' );

/* ---------- attributes, collection ---------- */

$sizes  = pp_seed_attribute( 'size', 'Size', array( 'S', 'M', 'L', 'XL', '2XL', '3XL' ) );
$fits   = pp_seed_attribute( 'fit', 'Fit', array( 'Regular', 'Oversize' ) );
$artist = pp_seed_attribute( 'artist', 'Artist', array( 'Rock Alarm', 'Saosin', 'Suicide Silence', 'The Devil Wears Prada', 'Underoath' ) );

$kv       = pp_seed_image( "$img_dir/ra27-keyvisual.jpg", 'Rock Alarm 2027 key visual' );
$kv_sq    = pp_seed_image( "$img_dir/ra27-keyvisual-square.jpg", 'Rock Alarm 2027 key visual (square)' );
$wordmark = pp_seed_image( "$img_dir/ra-wordmark-white.png", 'Rock Alarm wordmark (white)' );

$cat = term_exists( 'rock-alarm-2027', 'product_cat' );
if ( ! $cat ) {
	$cat = wp_insert_term( 'Rock Alarm 2027', 'product_cat', array(
		'slug'        => 'rock-alarm-2027',
		'description' => 'เสื้อ Rock Alarm Festival 2027 · พรีออเดอร์ 25.12.2026 · เทศกาล 06.02.2027',
	) );
}
$cat_id = (int) $cat['term_id'];
if ( $kv ) {
	update_term_meta( $cat_id, 'thumbnail_id', $kv );
}
WP_CLI::log( 'Collection: Rock Alarm 2027.' );

/* ---------- products (Rock Alarm 2026 tees as mockups) ---------- */

$products = array(
	array( 'RA-V1', 'Rock Alarm Black Tee V1', 'Rock Alarm', 'Regular', 690, 'ra-black-tee-v1', 'new', 'เสื้อยืดสีดำทรงปกติ ลายหน้าเต็มตัว ด้านหลังเป็นไลน์อัพศิลปินทั้งหมดของงาน' ),
	array( 'RA-V2', 'Rock Alarm Fade Tee V2', 'Rock Alarm', 'Oversize', 890, 'ra-fade-tee-v2', 'best-seller', 'เสื้อฟอกสีวินเทจทรง Oversize ลายหน้าเต็มตัว ด้านหลังไลน์อัพศิลปิน' ),
	array( 'RA-V4', 'Rock Alarm Fade Tee V4', 'Rock Alarm', 'Oversize', 890, 'ra-fade-tee-v4', 'new', 'เสื้อฟอกสีทรง Oversize ลายนกพิราบขาว-ดำ หัวใจและเฟือง ด้านหลังไลน์อัพศิลปิน' ),
	array( 'RA-V5', 'Saosin Black Tee V5', 'Saosin', 'Regular', 1090, 'saosin-black-tee-v5', '', 'เสื้อวง Saosin สีดำ ลายเส้นดอกกุหลาบ หน้าอกและเต็มหลัง' ),
	array( 'RA-V6', 'Saosin Fade Tee V6', 'Saosin', 'Oversize', 1290, 'saosin-fade-tee-v6', 'limited', 'เสื้อวง Saosin ฟอกสีทรง Oversize ลายคาวบอยขี่กระทิง' ),
	array( 'RA-V7', 'Suicide Silence Tee V7', 'Suicide Silence', 'Regular', 1090, 'suicide-silence-tee-v7', '', 'เสื้อวง Suicide Silence ลายสีเขียว ด้านหลัง “Where is your God?”' ),
	array( 'RA-V8', 'Suicide Silence Tee V8', 'Suicide Silence', 'Regular', 1090, 'suicide-silence-tee-v8', '', 'เสื้อวง Suicide Silence ลาย Asia Tour ด้านหลัง' ),
	array( 'RA-V9', 'The Devil Wears Prada V9', 'The Devil Wears Prada', 'Regular', 1090, 'tdwp-tee-v9', '', 'เสื้อวง The Devil Wears Prada ลายหน้าสีเหลือง-แดง' ),
	array( 'RA-V10', 'The Devil Wears Prada V10', 'The Devil Wears Prada', 'Regular', 1090, 'tdwp-tee-v10', '', 'เสื้อวง The Devil Wears Prada ลายขาวบนดำ' ),
	array( 'RA-V11', 'Underoath Tee V11', 'Underoath', 'Regular', 1090, 'underoath-tee-v11', '', 'เสื้อวง Underoath ลายเหลือง หน้า-หลัง' ),
);

$menu_order = 0;
foreach ( $products as $row ) {
	list( $sku, $name, $band, $fit, $price, $img, $tag, $details ) = $row;
	$menu_order++;
	if ( wc_get_product_id_by_sku( $sku ) ) {
		continue;
	}
	$p = new WC_Product_Variable();
	$p->set_name( $name );
	$p->set_sku( $sku );
	$p->set_status( 'publish' );
	$p->set_menu_order( $menu_order );
	$p->set_short_description( $details );
	$p->set_description( $details . "\n\n" . ( 'Oversize' === $fit ? 'ผ้าคอตตอนฟอกสี ทรง Oversize' : 'ผ้าคอตตอน 100% ทรงปกติ' ) . ' · พิมพ์โดย PrintPro ด้วยหมึกที่ CBG ผลิตเอง' );
	$p->set_category_ids( array( $cat_id ) );
	$image_id = pp_seed_image( "$img_dir/products/$img.jpg", $name );
	if ( $image_id ) {
		$p->set_image_id( $image_id );
	}
	if ( $tag ) {
		$t = term_exists( $tag, 'product_tag' ) ?: wp_insert_term( ucwords( str_replace( '-', ' ', $tag ) ), 'product_tag', array( 'slug' => $tag ) );
		$p->set_tag_ids( array( (int) $t['term_id'] ) );
	}

	$a_size = new WC_Product_Attribute();
	$a_size->set_id( $sizes['id'] );
	$a_size->set_name( $sizes['taxonomy'] );
	$a_size->set_options( array_values( $sizes['terms'] ) );
	$a_size->set_visible( true );
	$a_size->set_variation( true );

	$a_fit = new WC_Product_Attribute();
	$a_fit->set_id( $fits['id'] );
	$a_fit->set_name( $fits['taxonomy'] );
	$a_fit->set_options( array( $fits['terms'][ $fit ] ) );
	$a_fit->set_visible( true );

	$a_artist = new WC_Product_Attribute();
	$a_artist->set_id( $artist['id'] );
	$a_artist->set_name( $artist['taxonomy'] );
	$a_artist->set_options( array( $artist['terms'][ $band ] ) );
	$a_artist->set_visible( true );

	$p->set_attributes( array( $a_size, $a_fit, $a_artist ) );
	$pid = $p->save();

	foreach ( $sizes['terms'] as $label => $term_id ) {
		$v = new WC_Product_Variation();
		$v->set_parent_id( $pid );
		$v->set_attributes( array( $sizes['taxonomy'] => get_term( $term_id )->slug ) );
		$v->set_regular_price( (string) $price );
		$v->set_sku( "$sku-$label" );
		$v->set_manage_stock( true );
		$v->set_stock_quantity( 50 ); // placeholder stock
		$v->set_status( 'publish' );
		$v->save();
	}
	WC_Product_Variable::sync( $pid );
	WP_CLI::log( "Product: $name" );
}

/* ---------- hero slides & home tiles ---------- */

$slug_img = function ( $sku ) {
	$id = wc_get_product_id_by_sku( $sku );
	return $id ? (int) get_post_thumbnail_id( $id ) : 0;
};
$plink = function ( $sku ) {
	$id = wc_get_product_id_by_sku( $sku );
	return $id ? '/products/' . get_post_field( 'post_name', $id ) . '/' : '/collections/rock-alarm-2027/';
};

$slides = array(
	array( 'Rock Alarm 2027', $kv, '/collections/rock-alarm-2027/', false, 'center' ),
	array( 'Fade Tee V4', $slug_img( 'RA-V4' ), $plink( 'RA-V4' ), true, 'center 42%' ),
	array( 'Saosin Fade Tee V6', $slug_img( 'RA-V6' ), $plink( 'RA-V6' ), true, 'center 45%' ),
);
foreach ( $slides as $i => $s ) {
	$id = pp_seed_post( 'pp_slide', $s[0], array( 'menu_order' => $i ) );
	if ( $id ) {
		set_post_thumbnail( $id, $s[1] );
		update_post_meta( $id, 'pp_link', $s[2] );
		update_post_meta( $id, 'pp_wordmark', $s[3] );
		update_post_meta( $id, 'pp_position', $s[4] );
	}
}

$c = '/collections/rock-alarm-2027/';
$tiles = array(
	array( 'Rock Alarm 2027', $kv_sq, $c, false ),
	array( 'Fade Tee V2', $slug_img( 'RA-V2' ), $plink( 'RA-V2' ), true ),
	array( 'Black Tee V1', $slug_img( 'RA-V1' ), $plink( 'RA-V1' ), false ),
	array( 'Saosin', $slug_img( 'RA-V5' ), $c . '?band=saosin', false ),
	array( 'Suicide Silence', $slug_img( 'RA-V7' ), $c . '?band=suicide-silence', false ),
	array( 'The Devil Wears Prada', $slug_img( 'RA-V9' ), $c . '?band=the-devil-wears-prada', false ),
	array( 'Suicide Silence V8', $slug_img( 'RA-V8' ), $plink( 'RA-V8' ), false ),
	array( 'Underoath', $slug_img( 'RA-V11' ), $c . '?band=underoath', false ),
);
foreach ( $tiles as $i => $t ) {
	$id = pp_seed_post( 'pp_tile', $t[0], array( 'menu_order' => $i ) );
	if ( $id ) {
		set_post_thumbnail( $id, $t[1] );
		update_post_meta( $id, 'pp_link', $t[2] );
		update_post_meta( $id, 'pp_wordmark', $t[3] );
	}
}
WP_CLI::log( 'Hero slides and home tiles added.' );

/* ---------- content pages (placeholders for the team to fill in) ---------- */

$note  = '<!-- wp:paragraph --><p><em>[ตัวอย่างเนื้อหา — แก้ไขได้ที่ WordPress › Pages]</em></p><!-- /wp:paragraph -->';
$pages = array(
	'Pre-order FAQ'        => '<!-- wp:heading --><h2>พรีออเดอร์คืออะไร</h2><!-- /wp:heading --><!-- wp:paragraph --><p>สั่งและชำระเงินล่วงหน้า แล้วรับสินค้าตามรอบจัดส่ง หรือรับที่บูธหน้างานในวันเทศกาล</p><!-- /wp:paragraph -->',
	'FAQ'                  => '<!-- wp:heading --><h2>คำถามที่พบบ่อย</h2><!-- /wp:heading --><!-- wp:paragraph --><p>เพิ่มคำถาม-คำตอบได้ที่นี่</p><!-- /wp:paragraph -->',
	'Contact'              => '<!-- wp:paragraph --><p>อีเมล printpro@chaiyaboon.com · LINE: PrintPro</p><!-- /wp:paragraph -->',
	'Shipping Policy'      => '<!-- wp:paragraph --><p>ส่งฟรีทั่วประเทศเมื่อสั่งซื้อครบตามที่กำหนด ระยะเวลาจัดส่งตามรอบพรีออเดอร์</p><!-- /wp:paragraph -->',
	'Returns & Exchanges'  => '<!-- wp:paragraph --><p>เงื่อนไขการเปลี่ยน/คืนสินค้า</p><!-- /wp:paragraph -->',
	'Size Guide'           => '<!-- wp:table --><figure class="wp-block-table"><table><thead><tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr></thead><tbody><tr><td>S</td><td>36</td><td>27</td></tr><tr><td>M</td><td>38</td><td>28</td></tr><tr><td>L</td><td>40</td><td>29</td></tr><tr><td>XL</td><td>42</td><td>30</td></tr><tr><td>2XL</td><td>44</td><td>31</td></tr><tr><td>3XL</td><td>46</td><td>32</td></tr></tbody></table></figure><!-- /wp:table -->',
	'Terms & Conditions'   => '<!-- wp:paragraph --><p>ข้อกำหนดและเงื่อนไขการใช้บริการ</p><!-- /wp:paragraph -->',
	'Privacy Policy'       => '<!-- wp:paragraph --><p>นโยบายความเป็นส่วนตัว (PDPA)</p><!-- /wp:paragraph -->',
);
// WordPress already ships a draft “Privacy Policy” page: publish it instead of adding a second one.
$privacy_id = (int) get_option( 'wp_page_for_privacy_policy' );
if ( $privacy_id && get_post( $privacy_id ) ) {
	wp_update_post( array( 'ID' => $privacy_id, 'post_status' => 'publish', 'post_title' => 'Privacy Policy', 'post_name' => 'privacy-policy', 'menu_order' => 99 ) );
	unset( $pages['Privacy Policy'] );
}
$i = 0;
foreach ( $pages as $title => $body ) {
	$existing = get_page_by_path( sanitize_title( $title ) );
	if ( $existing ) {
		continue;
	}
	wp_insert_post( array(
		'post_type'    => 'page',
		'post_title'   => $title,
		'post_name'    => sanitize_title( $title ),
		'post_status'  => 'publish',
		'post_content' => $note . $body,
		'menu_order'   => $i++,
	) );
}
// Remove the default “Sample Page” and “Hello world!”.
foreach ( array( 'sample-page' ) as $slug ) {
	$pg = get_page_by_path( $slug );
	if ( $pg ) {
		wp_delete_post( $pg->ID, true );
	}
}
wp_delete_post( 1, true );
WP_CLI::log( 'Content pages added.' );

/* ---------- site settings ---------- */

$settings = get_option( 'printpro_site', array() );
if ( empty( $settings['collection_logo'] ) && $wordmark ) {
	$settings['collection_logo'] = wp_get_attachment_url( $wordmark );
	update_option( 'printpro_site', $settings );
}

/* ---------- team account ---------- */

$team_user = getenv( 'PRINTPRO_TEAM_USER' ) ?: 'printpro-team';
if ( ! username_exists( $team_user ) ) {
	$pass = getenv( 'PRINTPRO_TEAM_PASSWORD' ) ?: wp_generate_password( 16, false );
	$uid  = wp_create_user( $team_user, $pass, 'team@printpro.local' );
	( new WP_User( $uid ) )->set_role( 'shop_manager' );
	update_user_meta( $uid, 'admin_color', 'printpro' );
	WP_CLI::log( "Team login (Shop manager): $team_user / $pass" );
}
foreach ( get_users( array( 'role' => 'administrator' ) ) as $admin ) {
	update_user_meta( $admin->ID, 'admin_color', 'printpro' );
}

flush_rewrite_rules();
WP_CLI::success( 'PrintPro content is ready.' );
