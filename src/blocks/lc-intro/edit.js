import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import {
    BlockControls,
    InspectorControls,
    MediaUpload,
    MediaUploadCheck,
    RichText,
    useBlockProps,
} from '@wordpress/block-editor';
import {
    Button,
    FocalPointPicker,
    PanelBody,
    TextControl,
    TextareaControl,
    ToolbarButton,
    ToolbarGroup,
} from '@wordpress/components';

export default function Edit( { attributes, setAttributes } ) {
    const {
        eyebrow,
        heading,
        body,
        backgroundImageUrl,
        backgroundImageId,
        focalPoint,
    } = attributes;
    const [ isPreview, setIsPreview ] = useState( false );
    const blockProps = useBlockProps( {
        className: `lc-intro ${ isPreview ? 'is-preview-mode' : 'is-edit-mode' }${ backgroundImageUrl ? ' has-background-image' : '' }`,
        style: backgroundImageUrl
            ? {
                    '--lc-intro-background-image': `url(${ backgroundImageUrl })`,
                    '--lc-intro-background-position': `${ focalPoint?.x * 100 }% ${ focalPoint?.y * 100 }%`,
              }
            : undefined,
    } );

    const onSelectImage = ( media ) => {
        setAttributes( {
            backgroundImageUrl: media?.url || '',
            backgroundImageId: media?.id || undefined,
            focalPoint: { x: 0.5, y: 0.5 },
        } );
    };

    const removeImage = () => {
        setAttributes( {
            backgroundImageUrl: '',
            backgroundImageId: undefined,
            focalPoint: { x: 0.5, y: 0.5 },
        } );
    };

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Background', 'lc-block-theme' ) } initialOpen={ true }>
                    <div className="lc-intro__field lc-intro__field--sidebar-media">
                        <MediaUploadCheck>
                            <MediaUpload
                                onSelect={ onSelectImage }
                                allowedTypes={ [ 'image' ] }
                                value={ backgroundImageId }
                                render={ ( { open } ) => (
                                    <Button variant="secondary" onClick={ open }>
                                        { backgroundImageUrl
                                            ? __( 'Replace background image', 'lc-block-theme' )
                                            : __( 'Add background image', 'lc-block-theme' ) }
                                    </Button>
                                ) }
                            />
                        </MediaUploadCheck>
                        { backgroundImageUrl && (
                            <Button variant="tertiary" onClick={ removeImage }>
                                { __( 'Remove image', 'lc-block-theme' ) }
                            </Button>
                        ) }
                    </div>
                    { backgroundImageUrl && (
                        <div className="lc-intro__field lc-intro__field--focal-point">
                            <span className="lc-intro__label">{ __( 'Image focal point', 'lc-block-theme' ) }</span>
                            <FocalPointPicker
                                url={ backgroundImageUrl }
                                value={ focalPoint }
                                onChange={ ( value ) => setAttributes( { focalPoint: value } ) }
                            />
                        </div>
                    ) }
                </PanelBody>
            </InspectorControls>

            <BlockControls>
                <ToolbarGroup>
                    <ToolbarButton
                        isPressed={ ! isPreview }
                        onClick={ () => setIsPreview( false ) }
                    >
                        { __( 'Edit', 'lc-block-theme' ) }
                    </ToolbarButton>
                    <ToolbarButton
                        isPressed={ isPreview }
                        onClick={ () => setIsPreview( true ) }
                    >
                        { __( 'Preview', 'lc-block-theme' ) }
                    </ToolbarButton>
                </ToolbarGroup>
            </BlockControls>

            <section { ...blockProps }>
                <div className="lc-intro__content">
                    { isPreview ? (
                        <>
                            <p className="lc-intro__eyebrow">{ eyebrow }</p>
                            <h2 className="lc-intro__heading">{ heading }</h2>
                            <p className="lc-intro__body">{ body }</p>
                        </>
                    ) : (
                        <div className="lc-intro__form">
                            <TextControl
                                label={ __( 'Eyebrow', 'lc-block-theme' ) }
                                value={ eyebrow }
                                onChange={ ( value ) => setAttributes( { eyebrow: value } ) }
                            />
                            <div className="lc-intro__field">
                                <span className="lc-intro__label">{ __( 'Heading', 'lc-block-theme' ) }</span>
                                <RichText
                                    tagName="h2"
                                    className="lc-intro__heading"
                                    value={ heading }
                                    allowedFormats={ [] }
                                    placeholder={ __( 'Add heading', 'lc-block-theme' ) }
                                    onChange={ ( value ) => setAttributes( { heading: value } ) }
                                />
                            </div>
                            <TextareaControl
                                label={ __( 'Body', 'lc-block-theme' ) }
                                value={ body }
                                onChange={ ( value ) => setAttributes( { body: value } ) }
                            />
                        </div>
                    ) }
                </div>
            </section>
        </>
    );
}
