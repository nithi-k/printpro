<?php
/**
 * Plugin Name: PrintPro Headless
 * Description: Turns WordPress + WooCommerce into the admin panel for the PrintPro Next.js shop:
 *              hero slides, home tiles, site settings, content pages, cart hand-off to checkout,
 *              instant site refresh on save, and PrintPro admin branding.
 * Version:     1.0.0
 * Author:      PrintPro
 *
 * Config (wp-config.php or environment variables):
 *   PRINTPRO_FRONTEND_URL       e.g. http://localhost:3000  — the Next.js site
 *   PRINTPRO_REVALIDATE_URL     optional; URL WordPress calls to refresh the site (defaults to FRONTEND_URL)
 *   PRINTPRO_REVALIDATE_SECRET  shared secret with the Next.js site (REVALIDATE_SECRET)
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/* ─────────────────────────── config ─────────────────────────── */

function printpro_conf( $name, $default = '' ) {
	if ( defined( $name ) ) {
		return constant( $name );
	}
	$env = getenv( $name );
	return false !== $env && '' !== $env ? $env : $default;
}

function printpro_frontend_url() {
	return untrailingslashit( printpro_conf( 'PRINTPRO_FRONTEND_URL', 'http://localhost:3000' ) );
}

/* ─────────────────────────── content types ─────────────────────────── */

add_action( 'init', function () {
	$common = array(
		'public'              => false,
		'show_ui'             => true,
		'show_in_rest'        => true,
		'supports'            => array( 'title', 'thumbnail', 'page-attributes' ),
		'capability_type'     => 'page',
		'map_meta_cap'        => true,
		'exclude_from_search' => true,
	);

	register_post_type( 'pp_slide', array_merge( $common, array(
		'labels'        => array(
			'name'          => 'Hero Slides',
			'singular_name' => 'Hero Slide',
			'add_new_item'  => 'Add hero slide',
			'edit_item'     => 'Edit hero slide',
			'menu_name'     => 'Hero Slides',
		),
		'menu_icon'     => 'dashicons-images-alt2',
		'menu_position' => 56,
	) ) );

	register_post_type( 'pp_tile', array_merge( $common, array(
		'labels'        => array(
			'name'          => 'Home Tiles',
			'singular_name' => 'Home Tile',
			'add_new_item'  => 'Add home tile',
			'edit_item'     => 'Edit home tile',
			'menu_name'     => 'Home Tiles',
		),
		'menu_icon'     => 'dashicons-grid-view',
		'menu_position' => 57,
	) ) );

	foreach ( array( 'pp_slide', 'pp_tile' ) as $type ) {
		register_post_meta( $type, 'pp_link', array( 'type' => 'string', 'single' => true, 'show_in_rest' => true, 'sanitize_callback' => 'esc_url_raw' ) );
		register_post_meta( $type, 'pp_wordmark', array( 'type' => 'boolean', 'single' => true, 'show_in_rest' => true ) );
		register_post_meta( $type, 'pp_position', array( 'type' => 'string', 'single' => true, 'show_in_rest' => true, 'sanitize_callback' => 'sanitize_text_field' ) );
	}
} );

// Simple form screens for slides/tiles (no block editor needed).
add_filter( 'use_block_editor_for_post_type', function ( $use, $type ) {
	return in_array( $type, array( 'pp_slide', 'pp_tile' ), true ) ? false : $use;
}, 10, 2 );

add_action( 'add_meta_boxes', function () {
	foreach ( array( 'pp_slide', 'pp_tile' ) as $type ) {
		add_meta_box( 'pp_link_box', 'Link & display', 'printpro_link_box', $type, 'normal', 'high' );
	}
} );

function printpro_link_box( $post ) {
	wp_nonce_field( 'pp_link_box', 'pp_link_nonce' );
	$link     = get_post_meta( $post->ID, 'pp_link', true );
	$wordmark = get_post_meta( $post->ID, 'pp_wordmark', true );
	$position = get_post_meta( $post->ID, 'pp_position', true );
	?>
	<p><strong>Image:</strong> set it with “Featured image” on the right. Order: “Order” box (lower number shows first).</p>
	<p>
		<label for="pp_link"><strong>Link</strong> — page the slide/tile opens, e.g. <code>/collections/rock-alarm-2027/</code> or <code>/products/your-product/</code></label><br>
		<input type="text" id="pp_link" name="pp_link" value="<?php echo esc_attr( $link ); ?>" class="large-text">
	</p>
	<p>
		<label><input type="checkbox" name="pp_wordmark" value="1" <?php checked( $wordmark ); ?>> Show the collection logo on top of the image</label>
	</p>
	<p>
		<label for="pp_position"><strong>Image focus</strong> (optional) — which part stays visible when cropped, e.g. <code>center 40%</code></label><br>
		<input type="text" id="pp_position" name="pp_position" value="<?php echo esc_attr( $position ); ?>" class="regular-text" placeholder="center">
	</p>
	<?php
}

add_action( 'save_post', function ( $post_id ) {
	if ( ! isset( $_POST['pp_link_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['pp_link_nonce'] ) ), 'pp_link_box' ) ) {
		return;
	}
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}
	update_post_meta( $post_id, 'pp_link', isset( $_POST['pp_link'] ) ? sanitize_text_field( wp_unslash( $_POST['pp_link'] ) ) : '' );
	update_post_meta( $post_id, 'pp_wordmark', ! empty( $_POST['pp_wordmark'] ) );
	update_post_meta( $post_id, 'pp_position', isset( $_POST['pp_position'] ) ? sanitize_text_field( wp_unslash( $_POST['pp_position'] ) ) : '' );
} );

/* ─────────────────────────── site settings ─────────────────────────── */

function printpro_setting_fields() {
	return array(
		'topbar_title'    => array( 'Top bar — title', 'text', 'Rock Alarm 2027' ),
		'topbar_text'     => array( 'Top bar — text', 'text', 'Festival merch by PrintPro · Pre-order 25.12.2026 · Festival 06.02.2027' ),
		'topbar_link'     => array( 'Top bar — link', 'text', '/collections/rock-alarm-2027/' ),
		'preorder_date'   => array( 'Pre-order opens (countdown)', 'datetime-local', '2026-12-25T00:00' ),
		'festival_date'   => array( 'Festival date (countdown after pre-order opens)', 'datetime-local', '2027-02-06T00:00' ),
		'marquee'         => array( 'Scrolling text bar — one message per line', 'textarea', "PRE-ORDER ROCK ALARM 2027 OPENS 25.12.2026\nFREE SHIPPING ON ORDERS OVER ฿1,500\nCLICK TO SUBSCRIBE TO OUR EMAIL FOR 10% OFF YOUR FIRST ORDER\nALL IN ONE MERCH SOLUTION" ),
		'free_ship'       => array( 'Free shipping from (฿)', 'number', '1500' ),
		'contact_email'   => array( 'Contact email', 'email', 'printpro@chaiyaboon.com' ),
		'contact_line'    => array( 'LINE link', 'url', 'https://lin.ee/JXKVmm4' ),
		'facebook'        => array( 'Facebook URL', 'url', '' ),
		'instagram'       => array( 'Instagram URL', 'url', '' ),
		'tiktok'          => array( 'TikTok URL', 'url', '' ),
		'collection_logo' => array( 'Collection logo (white, transparent PNG URL)', 'url', '' ),
	);
}

function printpro_settings() {
	$saved = get_option( 'printpro_site', array() );
	$out   = array();
	foreach ( printpro_setting_fields() as $key => $f ) {
		$out[ $key ] = isset( $saved[ $key ] ) && '' !== $saved[ $key ] ? $saved[ $key ] : $f[2];
	}
	return $out;
}

add_action( 'admin_menu', function () {
	add_menu_page( 'PrintPro Site', 'PrintPro Site', 'edit_pages', 'printpro-site', 'printpro_settings_page', 'dashicons-admin-site-alt3', 2 );
} );

add_action( 'admin_init', function () {
	register_setting( 'printpro_site', 'printpro_site', array(
		'type'              => 'array',
		'sanitize_callback' => function ( $in ) {
			$out = array();
			foreach ( printpro_setting_fields() as $key => $f ) {
				$v = isset( $in[ $key ] ) ? wp_unslash( $in[ $key ] ) : '';
				if ( 'textarea' === $f[1] ) {
					$out[ $key ] = sanitize_textarea_field( $v );
				} elseif ( 'url' === $f[1] ) {
					$out[ $key ] = esc_url_raw( $v );
				} elseif ( 'email' === $f[1] ) {
					$out[ $key ] = sanitize_email( $v );
				} else {
					$out[ $key ] = sanitize_text_field( $v );
				}
			}
			return $out;
		},
	) );
} );

// Let shop managers (and editors) save the PrintPro settings.
add_filter( 'option_page_capability_printpro_site', function () {
	return 'edit_pages';
} );

function printpro_settings_page() {
	$s = printpro_settings();
	?>
	<div class="wrap pp-wrap">
		<h1>PrintPro Site</h1>
		<p>Text and dates shown across the shop. Products live under <a href="<?php echo esc_url( admin_url( 'edit.php?post_type=product' ) ); ?>">Products</a>; slides and tiles under <a href="<?php echo esc_url( admin_url( 'edit.php?post_type=pp_slide' ) ); ?>">Hero Slides</a> and <a href="<?php echo esc_url( admin_url( 'edit.php?post_type=pp_tile' ) ); ?>">Home Tiles</a>.</p>
		<form method="post" action="options.php">
			<?php settings_fields( 'printpro_site' ); ?>
			<table class="form-table" role="presentation">
				<?php foreach ( printpro_setting_fields() as $key => $f ) : ?>
					<tr>
						<th scope="row"><label for="pp_<?php echo esc_attr( $key ); ?>"><?php echo esc_html( $f[0] ); ?></label></th>
						<td>
							<?php if ( 'textarea' === $f[1] ) : ?>
								<textarea id="pp_<?php echo esc_attr( $key ); ?>" name="printpro_site[<?php echo esc_attr( $key ); ?>]" rows="5" class="large-text"><?php echo esc_textarea( $s[ $key ] ); ?></textarea>
							<?php else : ?>
								<input id="pp_<?php echo esc_attr( $key ); ?>" type="<?php echo esc_attr( $f[1] ); ?>" name="printpro_site[<?php echo esc_attr( $key ); ?>]" value="<?php echo esc_attr( $s[ $key ] ); ?>" class="regular-text">
							<?php endif; ?>
						</td>
					</tr>
				<?php endforeach; ?>
			</table>
			<?php submit_button( 'Save & update site' ); ?>
		</form>
	</div>
	<?php
}

/* ─────────────────────────── REST: one call for the whole site chrome ─────────────────────────── */

function printpro_image( $post_id, $size = 'full' ) {
	$id = get_post_thumbnail_id( $post_id );
	return $id ? wp_get_attachment_image_url( $id, $size ) : null;
}

function printpro_cards( $type ) {
	$posts = get_posts( array(
		'post_type'   => $type,
		'post_status' => 'publish',
		'numberposts' => 50,
		'orderby'     => array( 'menu_order' => 'ASC', 'date' => 'DESC' ),
	) );
	$out = array();
	foreach ( $posts as $p ) {
		$out[] = array(
			'id'       => $p->ID,
			'title'    => get_the_title( $p ),
			'image'    => printpro_image( $p->ID ),
			'link'     => (string) get_post_meta( $p->ID, 'pp_link', true ),
			'wordmark' => (bool) get_post_meta( $p->ID, 'pp_wordmark', true ),
			'position' => (string) get_post_meta( $p->ID, 'pp_position', true ),
		);
	}
	return $out;
}

add_action( 'rest_api_init', function () {
	register_rest_route( 'printpro/v1', '/site', array(
		'methods'             => 'GET',
		'permission_callback' => '__return_true',
		'callback'            => function () {
			$pages = get_pages( array( 'sort_column' => 'menu_order,post_title', 'post_status' => 'publish' ) );
			$skip  = array_map( 'intval', array(
				get_option( 'woocommerce_cart_page_id' ),
				get_option( 'woocommerce_checkout_page_id' ),
				get_option( 'woocommerce_myaccount_page_id' ),
				get_option( 'woocommerce_shop_page_id' ),
				get_option( 'page_on_front' ),
			) );
			$menu = array();
			foreach ( $pages as $pg ) {
				if ( in_array( (int) $pg->ID, $skip, true ) || $pg->post_parent ) {
					continue;
				}
				$menu[] = array( 'title' => get_the_title( $pg ), 'slug' => $pg->post_name );
			}
			return array(
				'settings'    => printpro_settings(),
				'slides'      => printpro_cards( 'pp_slide' ),
				'tiles'       => printpro_cards( 'pp_tile' ),
				'pages'       => $menu,
				'checkoutUrl' => home_url( '/?pp_checkout=' ),
			);
		},
	) );
} );

/* ─────────────────────────── cart hand-off: Next.js cart → Woo checkout ─────────────────────────── */
/*
 * The shop sends the visitor to /?pp_checkout=<base64url JSON [{id, size, qty}]>.
 * We rebuild the Woo cart from it and redirect to the WooCommerce checkout (Omise etc.).
 */
add_action( 'template_redirect', function () {
	if ( empty( $_GET['pp_checkout'] ) || ! function_exists( 'WC' ) ) {
		return;
	}
	$raw   = sanitize_text_field( wp_unslash( $_GET['pp_checkout'] ) );
	$json  = base64_decode( strtr( $raw, '-_', '+/' ) . str_repeat( '=', ( 4 - strlen( $raw ) % 4 ) % 4 ) );
	$items = json_decode( (string) $json, true );
	if ( ! is_array( $items ) ) {
		wp_safe_redirect( printpro_frontend_url() );
		exit;
	}
	if ( null === WC()->session ) {
		WC()->initialize_session();
	}
	if ( null === WC()->cart ) {
		wc_load_cart();
	}
	WC()->session->set_customer_session_cookie( true );
	WC()->cart->empty_cart();

	foreach ( array_slice( $items, 0, 50 ) as $item ) {
		$product_id = isset( $item['id'] ) ? absint( $item['id'] ) : 0;
		$qty        = isset( $item['qty'] ) ? max( 1, min( 99, absint( $item['qty'] ) ) ) : 1;
		$size       = isset( $item['size'] ) ? sanitize_text_field( $item['size'] ) : '';
		$product    = $product_id ? wc_get_product( $product_id ) : null;
		if ( ! $product ) {
			continue;
		}
		if ( $product->is_type( 'variable' ) ) {
			$attrs = array();
			foreach ( $product->get_variation_attributes() as $attr_name => $options ) {
				foreach ( $options as $opt ) {
					$term  = taxonomy_exists( $attr_name ) ? get_term_by( 'slug', $opt, $attr_name ) : false;
					$label = $term ? $term->name : $opt;
					if ( '' !== $size && ( 0 === strcasecmp( $label, $size ) || 0 === strcasecmp( $opt, $size ) ) ) {
						$attrs[ 'attribute_' . sanitize_title( $attr_name ) ] = $opt;
					}
				}
			}
			$variation_id = ( new WC_Product_Data_Store_CPT() )->find_matching_product_variation( $product, $attrs );
			if ( $variation_id ) {
				WC()->cart->add_to_cart( $product_id, $qty, $variation_id, $attrs );
			}
		} else {
			WC()->cart->add_to_cart( $product_id, $qty );
		}
	}
	wp_safe_redirect( wc_get_checkout_url() );
	exit;
}, 5 );

// Allow wp_safe_redirect back to the shop.
add_filter( 'allowed_redirect_hosts', function ( $hosts ) {
	$host = wp_parse_url( printpro_frontend_url(), PHP_URL_HOST );
	if ( $host ) {
		$hosts[] = $host;
	}
	return $hosts;
} );

/* ─────────────────────────── headless front end ─────────────────────────── */
/*
 * WordPress itself only serves checkout, cart, my-account and order pages.
 * Every other front-end URL goes to the Next.js shop.
 */
add_action( 'template_redirect', function () {
	if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || ! function_exists( 'is_woocommerce' ) ) {
		return;
	}
	if ( is_checkout() || is_cart() || is_account_page() || is_wc_endpoint_url() || isset( $_GET['wc-api'] ) || is_preview() ) {
		return;
	}
	$target = printpro_frontend_url();
	if ( is_product() ) {
		$target .= '/products/' . get_post_field( 'post_name', get_the_ID() ) . '/';
	} elseif ( is_product_category() ) {
		$target .= '/collections/' . get_queried_object()->slug . '/';
	} elseif ( is_page() ) {
		$target .= '/pages/' . get_post_field( 'post_name', get_the_ID() ) . '/';
	}
	wp_redirect( $target, 302 ); // phpcs:ignore WordPress.Security.SafeRedirect -- configured front-end URL.
	exit;
}, 20 );

// “Return to shop” / “Continue shopping” → the Next.js shop.
add_filter( 'woocommerce_return_to_shop_redirect', 'printpro_frontend_url' );
add_filter( 'woocommerce_continue_shopping_redirect', 'printpro_frontend_url' );

// Preview / “View product” links in the admin open the Next.js page.
add_filter( 'post_type_link', function ( $url, $post ) {
	if ( 'product' === $post->post_type && 'publish' === $post->post_status ) {
		return printpro_frontend_url() . '/products/' . $post->post_name . '/';
	}
	return $url;
}, 10, 2 );

/* Checkout look: PrintPro black / purple on the WooCommerce pages WordPress still serves. */
add_action( 'wp_head', function () {
	if ( ! function_exists( 'is_woocommerce' ) || ! ( is_checkout() || is_cart() || is_account_page() ) ) {
		return;
	}
	$logo = esc_url( printpro_frontend_url() . '/images/printpro-logo.png' );
	?>
	<style id="printpro-checkout">
		:root { --pp: #7b2fff; }
		body, .wp-site-blocks { background: #000 !important; color: #fff !important; font-family: "Instrument Sans", "Noto Sans Thai", system-ui, sans-serif !important; }
		header.wp-block-template-part, footer.wp-block-template-part { display: none !important; }
		.pp-checkout-bar { display: flex; align-items: center; justify-content: space-between; max-width: 1100px; margin: 0 auto; padding: 18px 24px; }
		.pp-checkout-bar img { height: 64px; }
		.pp-checkout-bar a { color: #fff; font: 700 12px/1 system-ui; letter-spacing: .05em; text-transform: uppercase; text-decoration: none; }
		a { color: #b98cff; }
		h1, h2, h3, h4, label, .wc-block-components-title { color: #fff !important; }
		input, select, textarea, .wc-block-components-text-input input, .wc-blocks-components-select__select { background: #111 !important; color: #fff !important; border-color: rgba(255,255,255,.25) !important; }
		.wc-block-components-text-input label, .wc-blocks-components-select__label { color: rgba(255,255,255,.6) !important; }
		.wc-block-components-button:not(.is-link), button.button, .button.alt, #place_order { background: var(--pp) !important; color: #fff !important; border: 0 !important; border-radius: 999px !important; font-weight: 700 !important; }
		.wc-block-components-sidebar, .wc-block-components-order-summary, .wc-block-checkout__sidebar { background: #111 !important; color: #fff !important; }
		.wc-block-components-radio-control__option, .wc-block-components-panel { color: #fff !important; }
		.wc-block-components-radio-control__input:checked { border-color: var(--pp) !important; }
		.wc-block-components-radio-control__input:checked::before { background: var(--pp) !important; }
	</style>
	<?php
	add_action( 'wp_body_open', function () use ( $logo ) {
		echo '<div class="pp-checkout-bar"><a href="' . esc_url( printpro_frontend_url() ) . '"><img src="' . $logo . '" alt="PrintPro"></a><a href="' . esc_url( printpro_frontend_url() ) . '">← Back to shop</a></div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- escaped above.
	} );
}, 99 );

/* ─────────────────────────── instant refresh of the Next.js site ─────────────────────────── */

function printpro_revalidate() {
	static $sent = false;
	$secret = printpro_conf( 'PRINTPRO_REVALIDATE_SECRET' );
	if ( $sent || ! $secret ) {
		return;
	}
	$sent = true;
	$base = untrailingslashit( printpro_conf( 'PRINTPRO_REVALIDATE_URL', printpro_frontend_url() ) );
	wp_remote_post( $base . '/api/revalidate/', array(
		'blocking' => false,
		'timeout'  => 2,
		'headers'  => array( 'x-revalidate-secret' => $secret ),
	) );
}

add_action( 'save_post', function ( $post_id, $post ) {
	if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
		return;
	}
	if ( in_array( $post->post_type, array( 'product', 'product_variation', 'pp_slide', 'pp_tile', 'page' ), true ) ) {
		printpro_revalidate();
	}
}, 99, 2 );
add_action( 'deleted_post', 'printpro_revalidate' );
add_action( 'trashed_post', 'printpro_revalidate' );
add_action( 'update_option_printpro_site', 'printpro_revalidate' );
add_action( 'edited_product_cat', 'printpro_revalidate' );
add_action( 'woocommerce_update_product', 'printpro_revalidate' );

/* ─────────────────────────── admin panel: PrintPro look & a simpler menu ─────────────────────────── */

add_action( 'admin_init', function () {
	wp_admin_css_color( 'printpro', 'PrintPro', '', array( '#0a0a0a', '#161616', '#7b2fff', '#b98cff' ), array( 'base' => '#b98cff', 'focus' => '#fff', 'current' => '#fff' ) );
} );

// New users default to the PrintPro colour scheme.
add_action( 'user_register', function ( $user_id ) {
	update_user_meta( $user_id, 'admin_color', 'printpro' );
} );

add_action( 'admin_head', function () {
	?>
	<style>
		.admin-color-printpro #adminmenu, .admin-color-printpro #adminmenuback, .admin-color-printpro #adminmenuwrap { background: #0a0a0a; }
		.admin-color-printpro #adminmenu .wp-submenu { background: #161616; }
		.admin-color-printpro #adminmenu li.current a.menu-top, .admin-color-printpro #adminmenu li.wp-has-current-submenu a.wp-has-current-submenu { background: #7b2fff; }
		.admin-color-printpro #wpadminbar { background: #0a0a0a; }
		.admin-color-printpro .wp-core-ui .button-primary { background: #7b2fff; border-color: #7b2fff; }
		.pp-wrap h1 { font-weight: 800; }
		#printpro_quick .pp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
		#printpro_quick .pp-grid a { display: block; padding: 12px; border-radius: 8px; background: #f3effc; color: #3b1680; font-weight: 600; text-decoration: none; }
		#printpro_quick .pp-grid a:hover { background: #7b2fff; color: #fff; }
	</style>
	<?php
} );

add_action( 'wp_dashboard_setup', function () {
	wp_add_dashboard_widget( 'printpro_quick', 'PrintPro — quick actions', function () {
		$links = array(
			'Add product'      => admin_url( 'post-new.php?post_type=product' ),
			'Orders'           => admin_url( 'admin.php?page=wc-orders' ),
			'Collections'      => admin_url( 'edit-tags.php?taxonomy=product_cat&post_type=product' ),
			'Stock'            => admin_url( 'edit.php?post_type=product&product_type=variable' ),
		);
		echo '<div class="pp-grid">';
		foreach ( $links as $label => $url ) {
			echo '<a href="' . esc_url( $url ) . '">' . esc_html( $label ) . '</a>';
		}
		echo '</div><p style="margin-top:12px"><a href="' . esc_url( printpro_frontend_url() ) . '" target="_blank" rel="noopener">Open the shop →</a></p>';
	} );
	// Less noise for the team.
	remove_meta_box( 'dashboard_quick_press', 'dashboard', 'side' );
	remove_meta_box( 'dashboard_primary', 'dashboard', 'side' );
	remove_meta_box( 'dashboard_site_health', 'dashboard', 'normal' );
	// Move our widget to the top.
	global $wp_meta_boxes;
	$dash = $wp_meta_boxes['dashboard']['normal']['core'] ?? array();
	if ( isset( $dash['printpro_quick'] ) ) {
		$wp_meta_boxes['dashboard']['normal']['core'] = array( 'printpro_quick' => $dash['printpro_quick'] ) + $dash; // phpcs:ignore WordPress.WP.GlobalVariablesOverride
	}
} );

// Hide what the team doesn't need.
add_action( 'admin_menu', function () {
	remove_menu_page( 'edit-comments.php' );
	// Site content (slides, tiles, texts, info pages) now lives in the shop's code (content/site.ts).
	// WordPress is only for products, stock and orders. Old entries are kept in the database, just hidden.
	remove_menu_page( 'edit.php?post_type=pp_slide' );
	remove_menu_page( 'edit.php?post_type=pp_tile' );
	remove_menu_page( 'printpro-site' );
	remove_menu_page( 'edit.php?post_type=page' );
	if ( ! current_user_can( 'manage_options' ) ) {
		remove_menu_page( 'tools.php' );
		remove_menu_page( 'edit.php' ); // blog posts are not used by the shop
	}
}, 999 );

// Admin bar: “Visit shop” goes to the Next.js site.
add_action( 'admin_bar_menu', function ( $bar ) {
	$bar->add_node( array( 'id' => 'printpro-shop', 'title' => 'Open PrintPro shop', 'href' => printpro_frontend_url(), 'meta' => array( 'target' => '_blank' ) ) );
}, 80 );

// Login screen.
add_action( 'login_enqueue_scripts', function () {
	$logo = esc_url( printpro_frontend_url() . '/images/printpro-logo.png' );
	?>
	<style>
		body.login { background: radial-gradient(circle at 50% 20%, #3b1680, #000 65%); }
		#login h1 a { background-image: url('<?php echo $logo; // phpcs:ignore ?>'); background-size: contain; width: 220px; height: 120px; }
		.login form { background: #111; border: 1px solid rgba(255,255,255,.1); border-radius: 12px; }
		.login label, .login #nav a, .login #backtoblog a { color: #ddd !important; }
		.wp-core-ui .button-primary { background: #7b2fff; border-color: #7b2fff; border-radius: 999px; }
	</style>
	<?php
} );
add_filter( 'login_headerurl', 'printpro_frontend_url' );
add_filter( 'login_headertext', function () {
	return 'PrintPro';
} );
add_filter( 'admin_footer_text', function () {
	return 'PrintPro admin · All in One Merch Solution';
} );

/* ─────────────────────────── CBG Commerce API connection ─────────────────────────── */

// WordPress Playground (PHP compiled to WASM) can crash when WooCommerce runs class-based
// callbacks at PHP shutdown (after an order is paid, stock changes queue a product sync there).
// Do that work before the request ends instead. Harmless on a normal server.
add_filter( 'woocommerce_defer_transactional_emails', '__return_false' );
function printpro_flush_deferred_sync() {
	global $wc_deferred_product_sync;
	if ( empty( $wc_deferred_product_sync ) ) {
		return;
	}
	// Same work as WC_Post_Data::do_deferred_product_sync(), without array_walk + class callable.
	$ids                      = wp_parse_id_list( $wc_deferred_product_sync );
	$wc_deferred_product_sync = array();
	foreach ( $ids as $id ) {
		$product = wc_get_product( $id );
		if ( $product && method_exists( $product, 'sync' ) ) {
			$product->sync( $product );
		}
	}
}
add_filter( 'rest_post_dispatch', function ( $response ) {
	printpro_flush_deferred_sync();
	return $response;
}, 999 );
add_filter( 'wp_redirect', function ( $location ) {
	printpro_flush_deferred_sync();
	return $location;
}, 999 );
add_action( 'admin_footer', 'printpro_flush_deferred_sync', 999 );
add_action( 'wp_footer', 'printpro_flush_deferred_sync', 999 );
add_action( 'shutdown', 'printpro_flush_deferred_sync', 1 ); // before WooCommerce's own (priority 10)

/*
 * The Commerce API (services/commerce-api) creates orders through the WooCommerce REST API.
 * It asks for its own login once: POST /wp-json/printpro/v1/platform-credentials
 * with header x-platform-secret = PRINTPRO_PLATFORM_SECRET. WordPress creates (or reuses) the
 * user "platform-api" (Shop manager) and returns a fresh application password.
 * Disabled unless PRINTPRO_PLATFORM_SECRET is set.
 */
add_action( 'rest_api_init', function () {
	register_rest_route( 'printpro/v1', '/platform-credentials', array(
		'methods'             => 'POST',
		'permission_callback' => function ( WP_REST_Request $req ) {
			$secret = (string) printpro_conf( 'PRINTPRO_PLATFORM_SECRET' );
			return '' !== $secret && hash_equals( $secret, (string) $req->get_header( 'x-platform-secret' ) );
		},
		'callback'            => function () {
			if ( ! class_exists( 'WP_Application_Passwords' ) || ! wp_is_application_passwords_available() ) {
				return new WP_Error( 'app_passwords_off', 'Application passwords need HTTPS (or WP_ENVIRONMENT_TYPE=local).', array( 'status' => 500 ) );
			}
			$login = 'platform-api';
			$user  = get_user_by( 'login', $login );
			if ( ! $user ) {
				$id = wp_insert_user( array(
					'user_login'   => $login,
					'user_pass'    => wp_generate_password( 32 ),
					'user_email'   => 'platform-api@localhost.invalid',
					'display_name' => 'CBG Commerce API',
					'role'         => 'shop_manager',
				) );
				if ( is_wp_error( $id ) ) {
					return $id;
				}
				$user = get_user_by( 'id', $id );
			}
			foreach ( WP_Application_Passwords::get_user_application_passwords( $user->ID ) as $item ) {
				if ( 'CBG Commerce API' === $item['name'] ) {
					WP_Application_Passwords::delete_application_password( $user->ID, $item['uuid'] );
				}
			}
			$created = WP_Application_Passwords::create_new_application_password( $user->ID, array( 'name' => 'CBG Commerce API' ) );
			if ( is_wp_error( $created ) ) {
				return $created;
			}
			return array( 'user' => $login, 'password' => $created[0] );
		},
	) );
} );
