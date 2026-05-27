<?php
/**
 * Main functions file for the LC Block Theme.
 *
 * @package lc-block-theme
 */

defined( 'ABSPATH' ) || exit;

/**
 * Enqueue theme utility CSS assets.
 */
function lc_block_theme_enqueue_assets() {
	wp_enqueue_style(
		'lc-block-theme-global',
		get_theme_file_uri( 'assets/css/theme.css' ),
		array(),
		wp_get_theme()->get( 'Version' )
	);

	wp_enqueue_style(
		'lc-block-theme-utilities',
		get_theme_file_uri( 'assets/css/utilities.css' ),
		array(),
		wp_get_theme()->get( 'Version' )
	);

	wp_enqueue_script(
		'lc-block-theme-navigation',
		get_theme_file_uri( 'assets/js/navigation.js' ),
		array(),
		wp_get_theme()->get( 'Version' ),
		true
	);
}
add_action( 'enqueue_block_assets', 'lc_block_theme_enqueue_assets' );

/**
 * Registers custom blocks for the LC Block Theme.
 */
function lc_block_theme_register_blocks() {
	$block_directories = glob( get_theme_file_path( 'build/blocks/*' ) );

	if ( empty( $block_directories ) ) {
		return;
	}

	foreach ( $block_directories as $block_directory ) {
		$block_json = $block_directory . '/block.json';

		if ( file_exists( $block_json ) ) {
			register_block_type( $block_directory );
		}
	}
}
add_action( 'init', 'lc_block_theme_register_blocks' );

require_once get_theme_file_path( 'inc/theme.php' );
