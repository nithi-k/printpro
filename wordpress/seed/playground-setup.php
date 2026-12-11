<?php
/**
 * First-run setup inside WordPress Playground (no WP-CLI needed).
 * Expects PP_ADMIN_USER, PP_ADMIN_PASSWORD, PP_TEAM_USER, PP_TEAM_PASSWORD to be defined.
 */
require_once '/wordpress/wp-load.php';

if ( ! class_exists( 'WP_CLI' ) ) {
	// Minimal stand-in so seed.php can report progress outside WP-CLI.
	class WP_CLI {
		public static function log( $m ) { echo $m, "\n"; }
		public static function warning( $m ) { echo 'Warning: ', $m, "\n"; }
		public static function success( $m ) { echo 'Success: ', $m, "\n"; }
		public static function error( $m ) { throw new Exception( $m ); }
	}
}

if ( class_exists( 'WC_Install' ) ) {
	WC_Install::create_pages();
}

putenv( 'PRINTPRO_TEAM_USER=' . PP_TEAM_USER );
putenv( 'PRINTPRO_TEAM_PASSWORD=' . PP_TEAM_PASSWORD );
require '/seed/seed.php';

$admin = get_user_by( 'login', PP_ADMIN_USER );
if ( $admin ) {
	wp_set_password( PP_ADMIN_PASSWORD, $admin->ID );
	update_user_meta( $admin->ID, 'admin_color', 'printpro' );
}
$team = get_user_by( 'login', PP_TEAM_USER );
if ( $team ) {
	wp_set_password( PP_TEAM_PASSWORD, $team->ID );
}
echo "PrintPro setup done\n";
