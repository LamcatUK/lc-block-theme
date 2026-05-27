<?php
/**
 * Render callback for the LC Intro block.
 *
 * @package lc-block-theme
 */

defined( 'ABSPATH' ) || exit;

/*
LC_BLOCK_META
{
  "title": "LC Intro",
  "category": "text",
  "icon": "welcome-write-blog",
  "description": "A simple intro block rendered with PHP.",
  "supports": {
    "html": false,
    "align": ["wide", "full"],
    "color": {
      "background": true,
      "text": true,
      "gradients": false,
      "link": false
    }
  },
  "attributes": {
    "eyebrow": {
      "type": "string",
      "default": "Start here"
    },
    "heading": {
      "type": "string",
      "default": "This is the LC Intro block"
    },
    "body": {
      "type": "string",
      "default": "Use this as a starting point for native Gutenberg block development with PHP rendering."
    },
    "backgroundImageUrl": {
      "type": "string",
      "default": ""
    },
    "backgroundImageId": {
      "type": "number"
    },
    "focalPoint": {
      "type": "object",
      "default": {
        "x": 0.5,
        "y": 0.5
      }
    }
  }
}
LC_BLOCK_META
*/

$eyebrow              = isset( $attributes['eyebrow'] ) ? $attributes['eyebrow'] : '';
$heading              = isset( $attributes['heading'] ) ? $attributes['heading'] : '';
$body                 = isset( $attributes['body'] ) ? $attributes['body'] : '';
$background_image_url = isset( $attributes['backgroundImageUrl'] ) ? $attributes['backgroundImageUrl'] : '';
$focal_point          = isset( $attributes['focalPoint'] ) && is_array( $attributes['focalPoint'] )
	? $attributes['focalPoint']
	: array(
		'x' => 0.5,
		'y' => 0.5,
	);

$styles = array();

if ( $background_image_url ) {
	$styles[] = sprintf( '--lc-intro-background-image:url(%s)', esc_url( $background_image_url ) );
	$styles[] = sprintf(
		'--lc-intro-background-position:%s%% %s%%',
		esc_attr( (string) ( (float) $focal_point['x'] * 100 ) ),
		esc_attr( (string) ( (float) $focal_point['y'] * 100 ) )
	);
}

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => 'lc-intro' . ( $background_image_url ? ' has-background-image' : '' ),
		'style' => implode( ';', $styles ),
	)
);
?>
<section <?php echo wp_kses_data( $wrapper_attributes ); ?>>
	<div class="lc-intro__content container">
		<?php if ( $eyebrow ) : ?>
			<p class="lc-intro__eyebrow"><?php echo esc_html( $eyebrow ); ?></p>
		<?php endif; ?>

		<?php if ( $heading ) : ?>
			<h2 class="lc-intro__heading"><?php echo esc_html( $heading ); ?></h2>
		<?php endif; ?>

		<?php if ( $body ) : ?>
			<p class="lc-intro__body"><?php echo esc_html( $body ); ?></p>
		<?php endif; ?>
	</div>
</section>
