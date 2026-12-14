<?php
/**
 * Plugin Name: PrintPro Headless
 * Description: WordPress + WooCommerce as the PrintPro back office only (products, stock, orders).
 *              No public front end: the shop reads WooCommerce through the CBG Commerce API.
 *              Instant shop refresh on product/stock changes, PrintPro admin branding,
 *              and a one-time login for the Commerce API in local development.
 * Version:     2.0.0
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

/* ─────────────────────────── admin only: no public WordPress front end ─────────────────────────── */
/*
 * WordPress is only the back office (products, stock, orders). Shoppers never use it:
 * the shop reads products through the Commerce API (WooCommerce REST API), and checkout
 * happens in the Commerce API. Any front-end URL goes to the shop.
 */
add_action( 'template_redirect', function () {
	if ( is_admin() || wp_doing_ajax() || wp_doing_cron() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) || is_preview() ) {
		return;
	}
	$target = printpro_frontend_url();
	if ( function_exists( 'is_product' ) && is_product() ) {
		$target .= '/products/' . get_post_field( 'post_name', get_the_ID() ) . '/';
	} elseif ( function_exists( 'is_product_category' ) && is_product_category() ) {
		$target .= '/collections/' . get_queried_object()->slug . '/';
	}
	wp_redirect( $target, 302 ); // phpcs:ignore WordPress.Security.SafeRedirect -- configured front-end URL.
	exit;
}, 20 );

// “View product” links in the admin open the shop page.
add_filter( 'post_type_link', function ( $url, $post ) {
	if ( 'product' === $post->post_type && 'publish' === $post->post_status ) {
		return printpro_frontend_url() . '/products/' . $post->post_name . '/';
	}
	return $url;
}, 10, 2 );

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
	if ( in_array( $post->post_type, array( 'product', 'product_variation' ), true ) ) {
		printpro_revalidate();
	}
}, 99, 2 );
add_action( 'deleted_post', 'printpro_revalidate' );
add_action( 'trashed_post', 'printpro_revalidate' );
add_action( 'edited_product_cat', 'printpro_revalidate' );
add_action( 'woocommerce_update_product', 'printpro_revalidate' );
// Stock changed by an order or by hand → refresh so the shop shows sold-out sizes.
add_action( 'woocommerce_product_set_stock', 'printpro_revalidate' );
add_action( 'woocommerce_variation_set_stock', 'printpro_revalidate' );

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
	// Site content lives in the shop's code (content/site.ts); WordPress is only products, stock and orders.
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
