<?php
/**
 * Theme setup and support functions for the LC Block Theme.
 *
 * @package lc-block-theme
 */

defined( 'ABSPATH' ) || exit;

require_once get_theme_file_path( 'inc/class-lc-primary-nav-walker.php' );

/**
 * Sets up theme defaults and registers support for various WordPress features.
 *
 * @since 1.0.0
 */
function lc_block_theme_setup() {
	add_theme_support( 'align-wide' );
	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'editor-styles' );
	add_theme_support( 'menus' );

	register_nav_menus(
		array(
			'primary' => __( 'Primary Menu', 'lc-block-theme' ),
			'footer'  => __( 'Footer Menu', 'lc-block-theme' ),
		)
	);

	add_editor_style(
		array(
			'style.css',
			'assets/css/theme.css',
			'assets/css/utilities.css',
		)
	);
}

add_action( 'after_setup_theme', 'lc_block_theme_setup' );

/**
 * Registers custom block styles for the LC Block Theme.
 *
 * @since 1.0.0
 */
function lc_block_theme_register_block_styles() {
	register_block_style(
		'core/group',
		array(
			'name'  => 'lc-container',
			'label' => __( 'LC Container', 'lc-block-theme' ),
		)
	);

	register_block_style(
		'core/cover',
		array(
			'name'  => 'lc-container',
			'label' => __( 'LC Container', 'lc-block-theme' ),
		)
	);
}
add_action( 'init', 'lc_block_theme_register_block_styles' );

function lc_block_theme_primary_menu_shortcode() {
	if ( ! has_nav_menu( 'primary' ) ) {
		return '';
	}

	$menu = wp_nav_menu(
		array(
			'theme_location' => 'primary',
			'container'      => 'nav',
			'container_class' => 'lc-primary-nav__panel',
			'menu_class'     => 'lc-primary-nav__menu',
			'fallback_cb'    => false,
			'echo'           => false,
			'depth'          => 2,
			'walker'         => new LC_Primary_Nav_Walker(),
		)
	);

	if ( ! $menu ) {
		return '';
	}

	ob_start();
	?>
	<div class="lc-primary-nav" data-mobile-nav>
		<button class="lc-primary-nav__mobile-toggle" type="button" aria-expanded="false" aria-controls="lc-primary-nav-panel">
			<span class="lc-primary-nav__mobile-toggle-label"><?php esc_html_e( 'Menu', 'lc-block-theme' ); ?></span>
			<span class="lc-primary-nav__mobile-toggle-icon" aria-hidden="true"></span>
		</button>
		<div class="lc-primary-nav__panel-wrap" id="lc-primary-nav-panel">
			<?php echo $menu; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
		</div>
	</div>
	<?php

	return ob_get_clean();
}
add_shortcode( 'lc_primary_menu', 'lc_block_theme_primary_menu_shortcode' );
