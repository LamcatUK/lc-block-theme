<?php
/**
 * Custom walker class for the primary navigation menu.
 *
 * Extends Walker_Nav_Menu to customize the output of the primary navigation.
 *
 * @package LC_Block_Theme
 */

defined( 'ABSPATH' ) || exit;

class LC_Primary_Nav_Walker extends Walker_Nav_Menu {
	public function start_lvl( &$output, $depth = 0, $args = null ) {
		$indent  = str_repeat( "\t", $depth );
		$output .= "\n$indent<ul class=\"sub-menu\">\n";
	}

	public function start_el( &$output, $item, $depth = 0, $args = null, $id = 0 ) {
		$indent    = $depth ? str_repeat( "\t", $depth ) : '';
		$classes   = empty( $item->classes ) ? array() : (array) $item->classes;
		$classes[] = 'menu-item-' . $item->ID;

		$has_children   = in_array( 'menu-item-has-children', $classes, true );
		$is_toggle_only = $has_children && ( empty( $item->url ) || '#' === $item->url );

		$class_names = implode( ' ', array_map( 'sanitize_html_class', array_filter( $classes ) ) );
		$output     .= $indent . '<li class="' . esc_attr( $class_names ) . '">';

		$title = apply_filters( 'the_title', $item->title, $item->ID );

		if ( $is_toggle_only ) {
			$output .= '<button class="lc-primary-nav__link lc-primary-nav__toggle-link" type="button" aria-expanded="false">';
			$output .= '<span class="lc-primary-nav__label">' . esc_html( $title ) . '</span>';
			$output .= '<span class="lc-primary-nav__toggle-icon" aria-hidden="true">+</span>';
			$output .= '</button>';
			return;
		}

		$attributes = '';
		if ( ! empty( $item->url ) ) {
			$attributes .= ' href="' . esc_url( $item->url ) . '"';
		}

		$output .= '<a class="lc-primary-nav__link"' . $attributes . '>';
		$output .= '<span class="lc-primary-nav__label">' . esc_html( $title ) . '</span>';
		if ( $has_children ) {
			$output .= '<span class="lc-primary-nav__toggle-icon" aria-hidden="true">+</span>';
		}
		$output .= '</a>';
	}

	public function end_el( &$output, $item, $depth = 0, $args = null ) {
		$output .= "</li>\n";
	}
}
