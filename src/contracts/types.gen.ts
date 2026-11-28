// Generated lesson model closure. Run yarn lesson-editor:contracts; do not edit.
type ApiPhilosophySharedTypeShape71 = {
    /**
     * Marginbottom
     */
    marginBottom?: number | string | null;
    /**
     * Marginend
     */
    marginEnd?: number | string | null;
    /**
     * Marginlg
     */
    marginLg?: string | null;
    /**
     * Marginmd
     */
    marginMd?: string | null;
    /**
     * Marginsm
     */
    marginSm?: string | null;
    /**
     * Marginstart
     */
    marginStart?: number | string | null;
    /**
     * Margintop
     */
    marginTop?: number | string | null;
    /**
     * Marginxl
     */
    marginXl?: string | null;
    /**
     * Marginxxl
     */
    marginXxl?: string | null;
};

type ApiPhilosophySharedTypeShape72 = {
    /**
     * Overflow
     */
    overflow?: 'visible' | 'hidden' | 'auto' | 'scroll' | null;
    /**
     * Overflowx
     */
    overflowX?: 'visible' | 'hidden' | 'auto' | 'scroll' | null;
    /**
     * Overflowy
     */
    overflowY?: 'visible' | 'hidden' | 'auto' | 'scroll' | null;
    /**
     * Paddingbottom
     */
    paddingBottom?: number | string | null;
    /**
     * Paddingend
     */
    paddingEnd?: number | string | null;
    /**
     * Paddinglg
     */
    paddingLg?: string | null;
    /**
     * Paddingmd
     */
    paddingMd?: string | null;
    /**
     * Paddingsm
     */
    paddingSm?: string | null;
    /**
     * Paddingstart
     */
    paddingStart?: number | string | null;
    /**
     * Paddingtop
     */
    paddingTop?: number | string | null;
    /**
     * Paddingxl
     */
    paddingXl?: string | null;
    /**
     * Paddingxxl
     */
    paddingXxl?: string | null;
    /**
     * Parentid
     */
    parentId?: string | null;
};

type ApiPhilosophySharedTypeShape73 = {
    /**
     * Maxheight
     */
    maxHeight?: string | null;
    /**
     * Maxwidth
     */
    maxWidth?: string | null;
    /**
     * Minheight
     */
    minHeight?: string | null;
    /**
     * Minwidth
     */
    minWidth?: string | null;
};

type ApiPhilosophySharedTypeShape74 = {
    /**
     * Background
     */
    background?:
        | 'primary'
        | 'secondary'
        | 'success'
        | 'info'
        | 'warning'
        | 'danger'
        | 'light'
        | 'dark'
        | 'body'
        | 'transparent'
        | null;
    /**
     * Border
     */
    border?: 'all' | 'top' | 'bottom' | 'start' | 'end' | 'none' | null;
    /**
     * Bordercolor
     */
    borderColor?:
        | 'primary'
        | 'secondary'
        | 'success'
        | 'info'
        | 'warning'
        | 'danger'
        | 'light'
        | 'dark'
        | null;
    /**
     * Borderwidth
     */
    borderWidth?: number | null;
};

type ApiPhilosophySharedTypeShape75 = {
    /**
     * Flexgrow
     */
    flexGrow?: boolean | null;
    /**
     * Flexshrink
     */
    flexShrink?: boolean | null;
    /**
     * Fontsize
     */
    fontSize?: number | null;
    /**
     * Fontweight
     */
    fontWeight?: 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | null;
};

type ApiPhilosophySharedTypeShape76 = {
    /**
     * Alignself
     */
    alignSelf?: 'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch' | null;
    /**
     * Alignment
     */
    alignment?: 'start' | 'center' | 'end' | null;
    /**
     * Arialabel
     */
    ariaLabel?: string | null;
};

type ApiPhilosophySharedTypeObject0<ApiPhilosophySharedTypeInput0> = {
    [ApiPhilosophySharedTypeKey0 in keyof ApiPhilosophySharedTypeInput0]: ApiPhilosophySharedTypeInput0[ApiPhilosophySharedTypeKey0];
};

type ApiPhilosophySharedTypeShape0 = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Lineheight
         */
        lineHeight?: '1' | 'sm' | 'base' | 'lg' | null;
    } & ApiPhilosophySharedTypeShape71 &
        ApiPhilosophySharedTypeShape73 & {
            /**
             * Objectposition
             */
            objectPosition?: 'center' | 'top' | 'bottom' | 'left' | 'right' | null;
            /**
             * Opacity
             */
            opacity?: number | null;
        } & ApiPhilosophySharedTypeShape72
>;

type ApiPhilosophySharedTypeShape1 = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Objectposition
         */
        objectPosition?: 'center' | 'top' | 'bottom' | 'left' | 'right' | null;
        /**
         * Opacity
         */
        opacity?: number | null;
    } & ApiPhilosophySharedTypeShape72
>;

type ApiPhilosophySharedTypeShape2 = {
    /**
     * Display
     */
    display?: 'none' | 'block' | 'inline' | 'inline-block' | 'flex' | 'inline-flex' | 'grid' | null;
    /**
     * Displayheading
     */
    displayHeading?: number | null;
    /**
     * Displaylg
     */
    displayLg?:
        | 'none'
        | 'block'
        | 'inline'
        | 'inline-block'
        | 'flex'
        | 'inline-flex'
        | 'grid'
        | null;
    /**
     * Displaymd
     */
    displayMd?:
        | 'none'
        | 'block'
        | 'inline'
        | 'inline-block'
        | 'flex'
        | 'inline-flex'
        | 'grid'
        | null;
    /**
     * Displaysm
     */
    displaySm?:
        | 'none'
        | 'block'
        | 'inline'
        | 'inline-block'
        | 'flex'
        | 'inline-flex'
        | 'grid'
        | null;
    /**
     * Displayxl
     */
    displayXl?:
        | 'none'
        | 'block'
        | 'inline'
        | 'inline-block'
        | 'flex'
        | 'inline-flex'
        | 'grid'
        | null;
    /**
     * Displayxxl
     */
    displayXxl?:
        | 'none'
        | 'block'
        | 'inline'
        | 'inline-block'
        | 'flex'
        | 'inline-flex'
        | 'grid'
        | null;
};

type ApiPhilosophySharedTypeShape3 = ApiPhilosophySharedTypeObject0<ApiPhilosophySharedTypeShape72>;

type ApiPhilosophySharedTypeShape4 = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Lineheight
         */
        lineHeight?: '1' | 'sm' | 'base' | 'lg' | null;
    } & ApiPhilosophySharedTypeShape71 &
        ApiPhilosophySharedTypeShape73 & {
            /**
             * Objectposition
             */
            objectPosition?: 'center' | 'top' | 'bottom' | 'left' | 'right' | null;
            /**
             * Opacity
             */
            opacity?: number | null;
        }
>;

type ApiPhilosophySharedTypeShape5 = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Lineheight
         */
        lineHeight?: '1' | 'sm' | 'base' | 'lg' | null;
    } & ApiPhilosophySharedTypeShape71 &
        ApiPhilosophySharedTypeShape73
>;

type ApiPhilosophySharedTypeShape6 = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape71 & ApiPhilosophySharedTypeShape73
>;

type ApiPhilosophySharedTypeShape7 = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Lineheight
         */
        lineHeight?: '1' | 'sm' | 'base' | 'lg' | null;
    } & ApiPhilosophySharedTypeShape71 & {
            /**
             * Maxheight
             */
            maxHeight?: string | null;
            /**
             * Maxwidth
             */
            maxWidth?: string | null;
        }
>;

type ApiPhilosophySharedTypeShape8 = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Lineheight
         */
        lineHeight?: '1' | 'sm' | 'base' | 'lg' | null;
    } & ApiPhilosophySharedTypeShape71
>;

type ApiPhilosophySharedTypeShape10 = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape76 & ApiPhilosophySharedTypeShape74
>;

type ApiPhilosophySharedTypeShape11 = {
    /**
     * Paddingbottom
     */
    paddingBottom?: number | string | null;
    /**
     * Paddingend
     */
    paddingEnd?: number | string | null;
    /**
     * Paddinglg
     */
    paddingLg?: string | null;
    /**
     * Paddingmd
     */
    paddingMd?: string | null;
    /**
     * Paddingsm
     */
    paddingSm?: string | null;
    /**
     * Paddingstart
     */
    paddingStart?: number | string | null;
    /**
     * Paddingtop
     */
    paddingTop?: number | string | null;
    /**
     * Paddingxl
     */
    paddingXl?: string | null;
    /**
     * Paddingxxl
     */
    paddingXxl?: string | null;
};

type ApiPhilosophySharedTypeShape12 =
    ApiPhilosophySharedTypeObject0<ApiPhilosophySharedTypeShape74>;

type ApiPhilosophySharedTypeShape13 = {
    /**
     * Textcolor
     */
    textColor?:
        | 'primary'
        | 'secondary'
        | 'success'
        | 'danger'
        | 'warning'
        | 'info'
        | 'light'
        | 'dark'
        | 'body'
        | 'muted'
        | 'white'
        | null;
    /**
     * Textdecoration
     */
    textDecoration?: 'none' | 'underline' | 'line-through' | null;
    /**
     * Texttransform
     */
    textTransform?: 'lowercase' | 'uppercase' | 'capitalize' | null;
    /**
     * Textwrap
     */
    textWrap?: 'wrap' | 'nowrap' | 'break' | null;
};

type ApiPhilosophySharedTypeShape14 = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape75 & {
        /**
         * Heightvalue
         */
        heightValue?: 'auto' | '25' | '50' | '75' | '100' | null;
    }
>;

type ApiPhilosophySharedTypeShape15 = {
    /**
     * Overflow
     */
    overflow?: 'visible' | 'hidden' | 'auto' | 'scroll' | null;
    /**
     * Overflowx
     */
    overflowX?: 'visible' | 'hidden' | 'auto' | 'scroll' | null;
    /**
     * Overflowy
     */
    overflowY?: 'visible' | 'hidden' | 'auto' | 'scroll' | null;
};

type ApiPhilosophySharedTypeShape16 =
    ApiPhilosophySharedTypeObject0<ApiPhilosophySharedTypeShape75>;

type ApiPhilosophySharedTypeShape17 = {
    /**
     * Fontsize
     */
    fontSize?: number | null;
    /**
     * Fontweight
     */
    fontWeight?: 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | null;
    /**
     * Heightvalue
     */
    heightValue?: 'auto' | '25' | '50' | '75' | '100' | null;
};

type ApiPhilosophySharedTypeShape18 =
    ApiPhilosophySharedTypeObject0<ApiPhilosophySharedTypeShape76>;

type ApiPhilosophySharedTypeShape19 = {
    /**
     * Rounded
     */
    rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
    /**
     * Shadow
     */
    shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
    /**
     * Spacing
     */
    spacing?: 'compact' | 'normal' | 'relaxed' | null;
};

type ApiPhilosophySharedTypeShape20 = {
    /**
     * Variant
     */
    variant?:
        | 'primary'
        | 'secondary'
        | 'success'
        | 'info'
        | 'warning'
        | 'danger'
        | 'light'
        | 'dark';
    /**
     * Verticalalign
     */
    verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
    /**
     * Widthvalue
     */
    widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
};

type ApiPhilosophySharedTypeShape21 = {
    /**
     * Rounded
     */
    rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
    /**
     * Shadow
     */
    shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
    /**
     * Size
     */
    size?: 'sm' | 'lg' | null;
    /**
     * Spacing
     */
    spacing?: 'compact' | 'normal' | 'relaxed' | null;
};

type ApiPhilosophySharedTypeShape22 = {
    /**
     * Title
     */
    title?: string;
    /**
     * Verticalalign
     */
    verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
    /**
     * Widthvalue
     */
    widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
};

type ApiPhilosophySharedTypeShape24 = {
    /**
     * Colormode
     */
    colorMode?: 'light' | 'dark' | null;
    /**
     * Cssclasses
     */
    cssClasses?: string | null;
    /**
     * Disabled
     */
    disabled?: boolean;
};

type ApiPhilosophySharedTypeShape32 = {
    /**
     * Colormode
     */
    colorMode?: 'light' | 'dark' | null;
    /**
     * Cssclasses
     */
    cssClasses?: string | null;
    /**
     * Defaultactivekey
     */
    defaultActiveKey?: string;
};

type ApiPhilosophySharedTypeShape33 = {
    /**
     * Colormode
     */
    colorMode?: 'light' | 'dark' | null;
    /**
     * Cssclasses
     */
    cssClasses?: string | null;
    /**
     * Defaultopen
     */
    defaultOpen?: boolean;
};

type ApiPhilosophySharedTypeShape34 = {
    /**
     * Format
     */
    format: 'plain' | 'html';
    /**
     * Heightvalue
     */
    heightValue?: 'auto' | '25' | '50' | '75' | '100' | null;
    /**
     * Id
     */
    id: string;
};

type ApiPhilosophySharedTypeShape41 = {
    /**
     * Variant
     */
    variant?:
        | 'primary'
        | 'secondary'
        | 'success'
        | 'info'
        | 'warning'
        | 'danger'
        | 'light'
        | 'dark'
        | 'link';
    /**
     * Verticalalign
     */
    verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
    /**
     * Widthvalue
     */
    widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
};

type ApiPhilosophySharedTypeShape42 = {
    /**
     * Captionslabel
     */
    captionsLabel?: string;
    /**
     * Captionslanguage
     */
    captionsLanguage?: string;
    /**
     * Captionssrc
     */
    captionsSrc?: string;
    /**
     * Colormode
     */
    colorMode?: 'light' | 'dark' | null;
    /**
     * Controls
     */
    controls?: boolean;
    /**
     * Cssclasses
     */
    cssClasses?: string | null;
};

type ApiPhilosophySharedTypeShape43 = {
    /**
     * Variant
     */
    variant?:
        | 'primary'
        | 'secondary'
        | 'success'
        | 'info'
        | 'warning'
        | 'danger'
        | 'light'
        | 'dark'
        | null;
    /**
     * Verticalalign
     */
    verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
    /**
     * Widthvalue
     */
    widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
};

type ApiPhilosophySharedTypeShape45 = {
    /**
     * Alignself
     */
    alignSelf?: 'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch' | null;
    /**
     * Alignment
     */
    alignment?: 'start' | 'center' | 'end' | null;
    /**
     * Animation
     */
    animation?: 'glow' | 'wave' | null;
    /**
     * Arialabel
     */
    ariaLabel?: string | null;
};

type ApiPhilosophySharedTypeShape48 = {
    /**
     * Max
     */
    max?: number;
    /**
     * Maxheight
     */
    maxHeight?: string | null;
    /**
     * Maxwidth
     */
    maxWidth?: string | null;
    /**
     * Min
     */
    min?: number;
    /**
     * Minheight
     */
    minHeight?: string | null;
    /**
     * Minwidth
     */
    minWidth?: string | null;
};

type ApiPhilosophySharedTypeShape50 = {
    /**
     * Newwindow
     */
    newWindow?: boolean;
    /**
     * Objectposition
     */
    objectPosition?: 'center' | 'top' | 'bottom' | 'left' | 'right' | null;
    /**
     * Opacity
     */
    opacity?: number | null;
    /**
     * Outline
     */
    outline?: boolean;
};

type ApiPhilosophySharedTypeShape51 = {
    /**
     * Triggertext
     */
    triggerText?: string | null;
    /**
     * Verticalalign
     */
    verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
    /**
     * Widthvalue
     */
    widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
};

type ApiPhilosophySharedTypeShape52 = {
    /**
     * Thumbnail
     */
    thumbnail?: boolean | null;
    /**
     * Verticalalign
     */
    verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
    /**
     * Widthvalue
     */
    widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
};

type ApiPhilosophySharedTypeShape53 = {
    /**
     * Vertical
     */
    vertical?: boolean;
    /**
     * Verticalalign
     */
    verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
    /**
     * Widthvalue
     */
    widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
};

type ApiPhilosophySharedTypeShape54 = {
    /**
     * Colormode
     */
    colorMode?: 'light' | 'dark' | null;
    /**
     * Cssclasses
     */
    cssClasses?: string | null;
    /**
     * Direction
     */
    direction?: 'horizontal' | 'vertical';
};

type ApiPhilosophySharedTypeShape56 = {
    /**
     * Alt
     */
    alt: string;
    /**
     * Arialabel
     */
    ariaLabel?: string | null;
    /**
     * Aspectratio
     */
    aspectRatio?: '1x1' | '4x3' | '16x9' | '21x9' | null;
};

type ApiPhilosophySharedTypeShape60 = {
    /**
     * Colspan
     */
    colSpan?: number;
    /**
     * Colormode
     */
    colorMode?: 'light' | 'dark' | null;
    /**
     * Cssclasses
     */
    cssClasses?: string | null;
};

type ApiPhilosophySharedTypeShape61 = {
    /**
     * Cssclasses
     */
    cssClasses?: string | null;
    /**
     * Defaultvalue
     */
    defaultValue?: string;
    /**
     * Disabled
     */
    disabled?: boolean;
};

type ApiPhilosophySharedTypeShape62 = {
    /**
     * Flexgrow
     */
    flexGrow?: boolean | null;
    /**
     * Flexshrink
     */
    flexShrink?: boolean | null;
    /**
     * Flush
     */
    flush?: boolean;
};

type ApiPhilosophySharedTypeShape63 = {
    /**
     * Id
     */
    id: string;
    /**
     * Lineheight
     */
    lineHeight?: '1' | 'sm' | 'base' | 'lg' | null;
    /**
     * Loop
     */
    loop?: boolean;
};

type ApiPhilosophySharedTypeShape64 = {
    /**
     * Md
     */
    md?: number | null;
    /**
     * Minheight
     */
    minHeight?: string | null;
    /**
     * Minwidth
     */
    minWidth?: string | null;
};

type ApiPhilosophySharedTypeShape66 = {
    /**
     * Targetid
     */
    targetId?: string | null;
    /**
     * Targetkey
     */
    targetKey?: string | null;
    /**
     * Text
     */
    text?: string;
};

type ApiPhilosophySharedTypeShape68 = {
    /**
     * Xl
     */
    xl?: number | null;
    /**
     * Xs
     */
    xs?: number;
    /**
     * Xxl
     */
    xxl?: number | null;
};

export type AccordionItemProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Eventkey
             */
            eventKey: string;
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape22
>;

export type AccordionProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Alignself
         */
        alignSelf?: 'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch' | null;
        /**
         * Alignment
         */
        alignment?: 'start' | 'center' | 'end' | null;
        /**
         * Alwaysopen
         */
        alwaysOpen?: boolean;
        /**
         * Arialabel
         */
        ariaLabel?: string | null;
    } & ApiPhilosophySharedTypeShape12 &
        ApiPhilosophySharedTypeShape32 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape62 &
        ApiPhilosophySharedTypeShape17 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type AlertProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
        /**
         * Dismissible
         */
        dismissible?: boolean;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape20
>;

export type AudioProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape18 & {
        /**
         * Autoplay
         */
        autoPlay?: boolean;
    } & ApiPhilosophySharedTypeShape12 &
        ApiPhilosophySharedTypeShape42 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 &
        ApiPhilosophySharedTypeShape63 &
        ApiPhilosophySharedTypeShape6 & {
            /**
             * Muted
             */
            muted?: boolean;
        } & ApiPhilosophySharedTypeShape1 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Src
             */
            src?: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type BadgeProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Element
             */
            element?: 'div' | 'span';
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 & {
            /**
             * Pill
             */
            pill?: boolean;
        } & ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text: string;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape20
>;

export type BootstrapBlock =
    | SlideCloseButton
    | SlidePlaceholder
    | SlidePlaceholderButton
    | SlideSpinner
    | SlideFormLabel
    | SlideTabContainer
    | SlideTabContent
    | SlideTabPane
    | SlideNavbar
    | SlideNavbarBrand
    | SlideNavbarToggle
    | SlideNavbarCollapse
    | SlideNav
    | SlideNavLink
    | SlidePagination
    | SlidePaginationItem
    | SlideInputGroup
    | SlideInputGroupText
    | SlideProgressGroup
    | SlideDropdownDivider
    | SlideDropdownHeader
    | SlideStack
    | SlideDivider
    | SlideAlert
    | SlideContentList
    | SlideContentListItem
    | SlideDescriptionList
    | SlideDescriptionTerm
    | SlideDescriptionDetails
    | SlideContainer
    | SlideText
    | SlideFigure
    | SlideBlockquote
    | SlideFigcaption
    | SlideCite
    | SlideTable
    | SlideTableHead
    | SlideTableBody
    | SlideTableFoot
    | SlideTableRow
    | SlideTableHeader
    | SlideTableCell
    | SlideTableCaption
    | SlideIndicator
    | SlideBadge
    | SlideListGroup
    | SlideListGroupItem
    | SlideCard
    | SlideCardHeader
    | SlideCardBody
    | SlideCardFooter
    | SlideCardTitle
    | SlideCardSubtitle
    | SlideCardText
    | SlideCardLink
    | SlideCardImage
    | SlideCardImageOverlay
    | SlideCardGroup;

export type BootstrapProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type BreadcrumbItemProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Active
         */
        active?: boolean;
    } & ApiPhilosophySharedTypeShape10 & {
            /**
             * Colormode
             */
            colorMode?: 'light' | 'dark' | null;
            /**
             * Cssclasses
             */
            cssClasses?: string | null;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Href
             */
            href?: string | null;
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text?: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type BreadcrumbProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type ButtonGroupProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape21 &
        ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape53
>;

export type ButtonProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Action
         */
        action?:
            | 'none'
            | 'link'
            | 'toggle'
            | 'show'
            | 'hide'
            | 'select-tab'
            | 'next-slide'
            | 'previous-slide';
        /**
         * Active
         */
        active?: boolean | null;
    } & ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape24 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Href
             */
            href?: string | null;
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape5 &
        ApiPhilosophySharedTypeShape50 &
        ApiPhilosophySharedTypeShape3 &
        ApiPhilosophySharedTypeShape21 &
        ApiPhilosophySharedTypeShape66 &
        ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape41
>;

export type CardImageProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Alignself
         */
        alignSelf?: 'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch' | null;
        /**
         * Alignment
         */
        alignment?: 'start' | 'center' | 'end' | null;
    } & ApiPhilosophySharedTypeShape56 &
        ApiPhilosophySharedTypeShape12 & {
            /**
             * Colormode
             */
            colorMode?: 'light' | 'dark' | null;
            /**
             * Cssclasses
             */
            cssClasses?: string | null;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape5 & {
            /**
             * Objectfit
             */
            objectFit?: 'contain' | 'cover' | 'fill' | 'scale-down' | 'none' | null;
        } & ApiPhilosophySharedTypeShape1 & {
            /**
             * Position
             */
            position?: 'top' | 'bottom';
        } & ApiPhilosophySharedTypeShape19 & {
            /**
             * Src
             */
            src: string;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape52
>;

export type CardLinkProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Href
             */
            href: string;
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type CardSubtitleProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Element
             */
            element?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
        } & ApiPhilosophySharedTypeShape16 &
        ApiPhilosophySharedTypeShape34 &
        ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type CardTitleProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Element
             */
            element?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
        } & ApiPhilosophySharedTypeShape16 &
        ApiPhilosophySharedTypeShape34 &
        ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type CarouselItemProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Caption
         */
        caption?: string;
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Eventkey
             */
            eventKey: string;
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape22
>;

export type CarouselProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Controls
         */
        controls?: boolean;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
        /**
         * Defaultactivekey
         */
        defaultActiveKey?: string;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Fade
             */
            fade?: boolean;
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Indicators
             */
            indicators?: boolean;
            /**
             * Interval
             */
            interval?: number;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type CloseButtonProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape24 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Label
             */
            label?: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type ContainerProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Flexgrow
             */
            flexGrow?: boolean | null;
            /**
             * Flexshrink
             */
            flexShrink?: boolean | null;
            /**
             * Fluid
             */
            fluid?: boolean | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
        } & ApiPhilosophySharedTypeShape17 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape4 &
        ApiPhilosophySharedTypeShape15 & {
            /**
             * Padding
             */
            padding?: number;
        } & ApiPhilosophySharedTypeShape11 & {
            /**
             * Parentid
             */
            parentId?: string | null;
        } & ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type ContentListProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Inline
             */
            inline?: boolean;
        } & ApiPhilosophySharedTypeShape4 & {
            /**
             * Ordered
             */
            ordered?: boolean;
        } & ApiPhilosophySharedTypeShape3 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Unstyled
             */
            unstyled?: boolean;
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type DividerProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape54 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type DropdownItemProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Action
         */
        action?:
            | 'none'
            | 'link'
            | 'toggle'
            | 'show'
            | 'hide'
            | 'select-tab'
            | 'next-slide'
            | 'previous-slide';
        /**
         * Active
         */
        active?: boolean | null;
    } & ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape24 &
        ApiPhilosophySharedTypeShape2 & {
            /**
             * Eventkey
             */
            eventKey?: string | null;
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Href
             */
            href?: string | null;
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape5 &
        ApiPhilosophySharedTypeShape50 &
        ApiPhilosophySharedTypeShape3 &
        ApiPhilosophySharedTypeShape21 &
        ApiPhilosophySharedTypeShape66 &
        ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape41
>;

export type DropdownProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape5 & {
            /**
             * Nav
             */
            nav?: boolean | null;
        } & ApiPhilosophySharedTypeShape1 &
        ApiPhilosophySharedTypeShape21 & {
            /**
             * Split
             */
            split?: boolean | null;
            /**
             * Text
             */
            text?: string;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape20
>;

export type EmbedProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Alignself
         */
        alignSelf?: 'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch' | null;
        /**
         * Alignment
         */
        alignment?: 'start' | 'center' | 'end' | null;
        /**
         * Allowfullscreen
         */
        allowFullScreen?: boolean;
        /**
         * Arialabel
         */
        ariaLabel?: string | null;
    } & ApiPhilosophySharedTypeShape12 & {
            /**
             * Colormode
             */
            colorMode?: 'light' | 'dark' | null;
            /**
             * Cssclasses
             */
            cssClasses?: string | null;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Src
             */
            src?: string;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape22
>;

export type FormLabelProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape16 & {
            /**
             * Format
             */
            format: 'plain' | 'html';
            /**
             * Heightvalue
             */
            heightValue?: 'auto' | '25' | '50' | '75' | '100' | null;
            /**
             * Htmlfor
             */
            htmlFor?: string | null;
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type GroupProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Element
             */
            element?:
                | 'div'
                | 'section'
                | 'article'
                | 'aside'
                | 'form'
                | 'fieldset'
                | 'nav'
                | 'ul'
                | 'li';
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type InputGroupProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape21 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type InteractionBlock =
    | SlideFormControl
    | SlideFormSelect
    | SlideFormRange
    | SlideGroup
    | SlideRatio
    | SlideAccordion
    | SlideAccordionItem
    | SlideTabs
    | SlideTab
    | SlideButton
    | SlideButtonGroup
    | SlideReveal
    | SlideTooltip
    | SlidePopover
    | SlideCarousel
    | SlideCarouselItem
    | SlideProgress
    | SlideModal
    | SlideOffcanvas
    | SlideDropdown
    | SlideToast
    | SlidePracticeInput
    | SlidePracticeSelect
    | SlidePracticeCheck
    | SlidePracticeRange
    | SlideBreadcrumb
    | SlideBreadcrumbItem
    | SlideVideo
    | SlideAudio
    | SlideEmbed
    | SlideDropdownItem;

export type ListGroupItemProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Active
         */
        active?: boolean;
    } & ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape24 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape43
>;

export type ListGroupProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape62 &
        ApiPhilosophySharedTypeShape17 & {
            /**
             * Horizontal
             */
            horizontal?: boolean;
            /**
             * Horizontalbreakpoint
             */
            horizontalBreakpoint?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | null;
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape5 & {
            /**
             * Numbered
             */
            numbered?: boolean;
        } & ApiPhilosophySharedTypeShape1 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type ModalProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Centered
         */
        centered?: boolean;
        /**
         * Closebutton
         */
        closeButton?: boolean;
    } & ApiPhilosophySharedTypeShape33 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Inline
             */
            inline?: boolean | null;
        } & ApiPhilosophySharedTypeShape0 & {
            /**
             * Rounded
             */
            rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
            /**
             * Scrollable
             */
            scrollable?: boolean;
            /**
             * Shadow
             */
            shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
            /**
             * Size
             */
            size?: 'sm' | 'lg' | 'xl' | 'fullscreen';
            /**
             * Spacing
             */
            spacing?: 'compact' | 'normal' | 'relaxed' | null;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape22
>;

export type NavbarProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Expand
             */
            expand?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type NavigationLinkProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Active
         */
        active?: boolean;
    } & ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape24 &
        ApiPhilosophySharedTypeShape2 & {
            /**
             * Eventkey
             */
            eventKey?: string | null;
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Href
             */
            href?: string;
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text?: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type NavigationProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape32 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape5 & {
            /**
             * Navbar
             */
            navbar?: boolean;
        } & ApiPhilosophySharedTypeShape1 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Variant
             */
            variant?: 'tabs' | 'pills' | 'underline' | null;
        } & ApiPhilosophySharedTypeShape53
>;

export type OffcanvasProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape18 & {
        /**
         * Backdrop
         */
        backdrop?: boolean;
    } & ApiPhilosophySharedTypeShape12 & {
            /**
             * Closebutton
             */
            closeButton?: boolean;
        } & ApiPhilosophySharedTypeShape33 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 & {
            /**
             * Placement
             */
            placement?: 'start' | 'end' | 'top' | 'bottom';
        } & ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape22
>;

export type PaginationItemProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Active
         */
        active?: boolean;
    } & ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape24 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text?: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type PaginationProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape21 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type PlaceholderButtonProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape45 &
        ApiPhilosophySharedTypeShape12 & {
            /**
             * Colormode
             */
            colorMode?: 'light' | 'dark' | null;
            /**
             * Cssclasses
             */
            cssClasses?: string | null;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Lg
             */
            lg?: number | null;
        } & ApiPhilosophySharedTypeShape7 &
        ApiPhilosophySharedTypeShape64 &
        ApiPhilosophySharedTypeShape1 & {
            /**
             * Rounded
             */
            rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
            /**
             * Shadow
             */
            shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
            /**
             * Size
             */
            size?: 'sm' | 'lg' | null;
            /**
             * Sm
             */
            sm?: number | null;
            /**
             * Spacing
             */
            spacing?: 'compact' | 'normal' | 'relaxed' | null;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape20 &
        ApiPhilosophySharedTypeShape68
>;

export type PlaceholderProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape45 &
        ApiPhilosophySharedTypeShape12 & {
            /**
             * Colormode
             */
            colorMode?: 'light' | 'dark' | null;
            /**
             * Cssclasses
             */
            cssClasses?: string | null;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Lg
             */
            lg?: number | null;
        } & ApiPhilosophySharedTypeShape7 &
        ApiPhilosophySharedTypeShape64 &
        ApiPhilosophySharedTypeShape1 & {
            /**
             * Rounded
             */
            rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
            /**
             * Shadow
             */
            shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
            /**
             * Size
             */
            size?: 'xs' | 'sm' | 'lg' | null;
            /**
             * Sm
             */
            sm?: number | null;
            /**
             * Spacing
             */
            spacing?: 'compact' | 'normal' | 'relaxed' | null;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape20 &
        ApiPhilosophySharedTypeShape68
>;

export type PopoverProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 & {
            /**
             * Placement
             */
            placement?: 'top' | 'bottom' | 'start' | 'end';
        } & ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text?: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Title
             */
            title?: string;
        } & ApiPhilosophySharedTypeShape51
>;

export type PracticeCheckProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
        /**
         * Defaultchecked
         */
        defaultChecked?: boolean;
        /**
         * Disabled
         */
        disabled?: boolean;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Label
             */
            label?: string;
        } & ApiPhilosophySharedTypeShape5 & {
            /**
             * Name
             */
            name?: string;
        } & ApiPhilosophySharedTypeShape1 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Type
             */
            type?: 'checkbox' | 'switch' | 'radio';
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type PracticeInputProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Controlonly
         */
        controlOnly?: boolean | null;
    } & ApiPhilosophySharedTypeShape61 &
        ApiPhilosophySharedTypeShape2 & {
            /**
             * Feedback
             */
            feedback?: string | null;
            /**
             * Flexgrow
             */
            flexGrow?: boolean | null;
            /**
             * Flexshrink
             */
            flexShrink?: boolean | null;
            /**
             * Floating
             */
            floating?: boolean | null;
        } & ApiPhilosophySharedTypeShape17 & {
            /**
             * Helptext
             */
            helpText?: string | null;
            /**
             * Id
             */
            id: string;
            /**
             * Label
             */
            label?: string;
        } & ApiPhilosophySharedTypeShape0 & {
            /**
             * Placeholder
             */
            placeholder?: string;
            /**
             * Plaintext
             */
            plaintext?: boolean | null;
            /**
             * Readonly
             */
            readOnly?: boolean | null;
            /**
             * Required
             */
            required?: boolean;
            /**
             * Rounded
             */
            rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
            /**
             * Rows
             */
            rows?: number | null;
            /**
             * Shadow
             */
            shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
            /**
             * Size
             */
            size?: 'sm' | 'lg' | null;
            /**
             * Spacing
             */
            spacing?: 'compact' | 'normal' | 'relaxed' | null;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Type
             */
            type?: 'text' | 'email' | 'number' | 'textarea' | 'password' | 'file' | 'search';
            /**
             * Validation
             */
            validation?: 'valid' | 'invalid' | null;
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type PracticeOption = {
    /**
     * Disabled
     */
    disabled?: boolean;
    /**
     * Label
     */
    label: string;
    /**
     * Value
     */
    value: string;
};

export type PracticeRangeProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
        /**
         * Defaultvalue
         */
        defaultValue?: number;
        /**
         * Disabled
         */
        disabled?: boolean;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Label
             */
            label?: string;
        } & ApiPhilosophySharedTypeShape8 &
        ApiPhilosophySharedTypeShape48 &
        ApiPhilosophySharedTypeShape1 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Step
             */
            step?: number;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type PracticeSelectProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
    } & ApiPhilosophySharedTypeShape61 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Label
             */
            label?: string;
        } & ApiPhilosophySharedTypeShape5 & {
            /**
             * Multiple
             */
            multiple?: boolean | null;
            /**
             * Objectposition
             */
            objectPosition?: 'center' | 'top' | 'bottom' | 'left' | 'right' | null;
            /**
             * Opacity
             */
            opacity?: number | null;
            /**
             * Options
             */
            options?: Array<PracticeOption>;
        } & ApiPhilosophySharedTypeShape3 & {
            /**
             * Required
             */
            required?: boolean;
        } & ApiPhilosophySharedTypeShape21 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type ProgressProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Alignself
         */
        alignSelf?: 'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch' | null;
        /**
         * Alignment
         */
        alignment?: 'start' | 'center' | 'end' | null;
        /**
         * Animated
         */
        animated?: boolean;
        /**
         * Arialabel
         */
        ariaLabel?: string | null;
    } & ApiPhilosophySharedTypeShape12 & {
            /**
             * Colormode
             */
            colorMode?: 'light' | 'dark' | null;
            /**
             * Cssclasses
             */
            cssClasses?: string | null;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Label
             */
            label?: string;
        } & ApiPhilosophySharedTypeShape8 &
        ApiPhilosophySharedTypeShape48 &
        ApiPhilosophySharedTypeShape1 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Striped
             */
            striped?: boolean;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Value
             */
            value?: number;
        } & ApiPhilosophySharedTypeShape20
>;

export type RatioProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape18 & {
        /**
         * Aspectratio
         */
        aspectRatio?: '1x1' | '4x3' | '16x9' | '21x9';
    } & ApiPhilosophySharedTypeShape12 & {
            /**
             * Colormode
             */
            colorMode?: 'light' | 'dark' | null;
            /**
             * Cssclasses
             */
            cssClasses?: string | null;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type RevealProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape33 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type RichTextProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape16 &
        ApiPhilosophySharedTypeShape34 &
        ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type SemanticTextProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Element
             */
            element:
                | 'p'
                | 'h1'
                | 'h2'
                | 'h3'
                | 'h4'
                | 'h5'
                | 'h6'
                | 'div'
                | 'span'
                | 'lead'
                | 'legend'
                | 'label'
                | 'small';
        } & ApiPhilosophySharedTypeShape16 &
        ApiPhilosophySharedTypeShape34 &
        ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type SlideAccordion = {
    props: AccordionProps;
    /**
     * Type
     */
    type: 'Accordion';
};

export type SlideAccordionItem = {
    props: AccordionItemProps;
    /**
     * Type
     */
    type: 'AccordionItem';
};

export type SlideAlert = {
    props: AlertProps;
    /**
     * Type
     */
    type: 'Alert';
};

export type SlideAudio = {
    props: AudioProps;
    /**
     * Type
     */
    type: 'Audio';
};

export type SlideBadge = {
    props: BadgeProps;
    /**
     * Type
     */
    type: 'Badge';
};

export type SlideBlockquote = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'Blockquote';
};

export type SlideBreadcrumb = {
    props: BreadcrumbProps;
    /**
     * Type
     */
    type: 'Breadcrumb';
};

export type SlideBreadcrumbItem = {
    props: BreadcrumbItemProps;
    /**
     * Type
     */
    type: 'BreadcrumbItem';
};

export type SlideButton = {
    props: ButtonProps;
    /**
     * Type
     */
    type: 'Button';
};

export type SlideButtonGroup = {
    props: ButtonGroupProps;
    /**
     * Type
     */
    type: 'ButtonGroup';
};

export type SlideCallout = {
    props: SlideCalloutProps;
    /**
     * Type
     */
    type: 'Callout';
};

export type SlideCalloutProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Hideafterseconds
             */
            hideAfterSeconds: number;
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 & {
            /**
             * Rounded
             */
            rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
            /**
             * Shadow
             */
            shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
            /**
             * Showafterseconds
             */
            showAfterSeconds: number;
            /**
             * Spacing
             */
            spacing?: 'compact' | 'normal' | 'relaxed' | null;
            /**
             * Text
             */
            text: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Variant
             */
            variant?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger' | null;
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type SlideCard = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'Card';
};

export type SlideCardBody = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'CardBody';
};

export type SlideCardFooter = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'CardFooter';
};

export type SlideCardGroup = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'CardGroup';
};

export type SlideCardHeader = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'CardHeader';
};

export type SlideCardImage = {
    props: CardImageProps;
    /**
     * Type
     */
    type: 'CardImage';
};

export type SlideCardImageOverlay = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'CardImageOverlay';
};

export type SlideCardLink = {
    props: CardLinkProps;
    /**
     * Type
     */
    type: 'CardLink';
};

export type SlideCardSubtitle = {
    props: CardSubtitleProps;
    /**
     * Type
     */
    type: 'CardSubtitle';
};

export type SlideCardText = {
    props: RichTextProps;
    /**
     * Type
     */
    type: 'CardText';
};

export type SlideCardTitle = {
    props: CardTitleProps;
    /**
     * Type
     */
    type: 'CardTitle';
};

export type SlideCarousel = {
    props: CarouselProps;
    /**
     * Type
     */
    type: 'Carousel';
};

export type SlideCarouselItem = {
    props: CarouselItemProps;
    /**
     * Type
     */
    type: 'CarouselItem';
};

export type SlideCite = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'Cite';
};

export type SlideCloseButton = {
    props: CloseButtonProps;
    /**
     * Type
     */
    type: 'CloseButton';
};

export type SlideColumn = {
    props: SlideColumnProps;
    /**
     * Type
     */
    type: 'Column';
};

export type SlideColumnProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Extraextralargeoffset
             */
            extraExtraLargeOffset?: number | null;
            /**
             * Extraextralargeorder
             */
            extraExtraLargeOrder?: number | null;
            /**
             * Extraextralargewidth
             */
            extraExtraLargeWidth?: number | null;
            /**
             * Extraextralargewidthmode
             */
            extraExtraLargeWidthMode?: 'fixed' | 'equal' | 'auto' | null;
            /**
             * Extralargeoffset
             */
            extraLargeOffset?: number | null;
            /**
             * Extralargeorder
             */
            extraLargeOrder?: number | null;
            /**
             * Extralargewidth
             */
            extraLargeWidth?: number | null;
            /**
             * Extralargewidthmode
             */
            extraLargeWidthMode?: 'fixed' | 'equal' | 'auto' | null;
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Largeoffset
             */
            largeOffset?: number | null;
            /**
             * Largeorder
             */
            largeOrder?: number | null;
            /**
             * Largewidth
             */
            largeWidth?: number | null;
            /**
             * Largewidthmode
             */
            largeWidthMode?: 'fixed' | 'equal' | 'auto' | null;
        } & ApiPhilosophySharedTypeShape7 & {
            /**
             * Mediumoffset
             */
            mediumOffset?: number | null;
            /**
             * Mediumorder
             */
            mediumOrder?: number | null;
            /**
             * Mediumwidth
             */
            mediumWidth?: number | null;
            /**
             * Mediumwidthmode
             */
            mediumWidthMode?: 'fixed' | 'equal' | 'auto' | null;
            /**
             * Minheight
             */
            minHeight?: string | null;
            /**
             * Minwidth
             */
            minWidth?: string | null;
            /**
             * Mobileoffset
             */
            mobileOffset?: number | null;
            /**
             * Mobileorder
             */
            mobileOrder?: number | null;
            /**
             * Mobilewidth
             */
            mobileWidth: number;
            /**
             * Mobilewidthmode
             */
            mobileWidthMode?: 'fixed' | 'equal' | 'auto' | null;
            /**
             * Objectposition
             */
            objectPosition?: 'center' | 'top' | 'bottom' | 'left' | 'right' | null;
            /**
             * Offset
             */
            offset?: number | null;
            /**
             * Opacity
             */
            opacity?: number | null;
            /**
             * Order
             */
            order?: number | null;
        } & ApiPhilosophySharedTypeShape15 &
        ApiPhilosophySharedTypeShape11 & {
            /**
             * Parentid
             */
            parentId: string;
            /**
             * Rounded
             */
            rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
            /**
             * Shadow
             */
            shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
            /**
             * Smalloffset
             */
            smallOffset?: number | null;
            /**
             * Smallorder
             */
            smallOrder?: number | null;
            /**
             * Smallwidth
             */
            smallWidth?: number | null;
            /**
             * Smallwidthmode
             */
            smallWidthMode?: 'fixed' | 'equal' | 'auto' | null;
            /**
             * Spacing
             */
            spacing?: 'compact' | 'normal' | 'relaxed' | null;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Width
             */
            width: number;
            /**
             * Widthmode
             */
            widthMode?: 'fixed' | 'equal' | 'auto' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type SlideContainer = {
    props: ContainerProps;
    /**
     * Type
     */
    type: 'Container';
};

export type SlideContentList = {
    props: ContentListProps;
    /**
     * Type
     */
    type: 'ContentList';
};

export type SlideContentListItem = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'ContentListItem';
};

export type SlideDescriptionDetails = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'DescriptionDetails';
};

export type SlideDescriptionList = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'DescriptionList';
};

export type SlideDescriptionTerm = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'DescriptionTerm';
};

export type SlideDivider = {
    props: DividerProps;
    /**
     * Type
     */
    type: 'Divider';
};

export type SlideDropdown = {
    props: DropdownProps;
    /**
     * Type
     */
    type: 'Dropdown';
};

export type SlideDropdownDivider = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'DropdownDivider';
};

export type SlideDropdownHeader = {
    props: RichTextProps;
    /**
     * Type
     */
    type: 'DropdownHeader';
};

export type SlideDropdownItem = {
    props: DropdownItemProps;
    /**
     * Type
     */
    type: 'DropdownItem';
};

export type SlideEmbed = {
    props: EmbedProps;
    /**
     * Type
     */
    type: 'Embed';
};

export type SlideFigcaption = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'Figcaption';
};

export type SlideFigure = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'Figure';
};

export type SlideFormControl = {
    props: PracticeInputProps;
    /**
     * Type
     */
    type: 'FormControl';
};

export type SlideFormLabel = {
    props: FormLabelProps;
    /**
     * Type
     */
    type: 'FormLabel';
};

export type SlideFormRange = {
    props: PracticeRangeProps;
    /**
     * Type
     */
    type: 'FormRange';
};

export type SlideFormSelect = {
    props: PracticeSelectProps;
    /**
     * Type
     */
    type: 'FormSelect';
};

export type SlideGroup = {
    props: GroupProps;
    /**
     * Type
     */
    type: 'Group';
};

export type SlideHeading = {
    props: SlideHeadingProps;
    /**
     * Type
     */
    type: 'Heading';
};

export type SlideHeadingProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Level
             */
            level?: 1 | 2 | 3 | 4 | 5 | 6 | null;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type SlideImage = {
    props: SlideImageProps;
    /**
     * Type
     */
    type: 'Image';
};

export type SlideImageProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Alignself
         */
        alignSelf?: 'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch' | null;
        /**
         * Alignment
         */
        alignment: 'start' | 'center' | 'end';
    } & ApiPhilosophySharedTypeShape56 &
        ApiPhilosophySharedTypeShape12 & {
            /**
             * Caption
             */
            caption: string;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape5 & {
            /**
             * Objectfit
             */
            objectFit?: 'contain' | 'cover' | 'fill' | 'scale-down' | 'none' | null;
        } & ApiPhilosophySharedTypeShape1 & {
            /**
             * Rounded
             */
            rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
            /**
             * Roundedcircle
             */
            roundedCircle?: boolean | null;
            /**
             * Shadow
             */
            shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
            /**
             * Size
             */
            size: 'small' | 'medium' | 'large' | 'full';
            /**
             * Src
             */
            src: string;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape52
>;

export type SlideIndicator = {
    props: BadgeProps;
    /**
     * Type
     */
    type: 'Indicator';
};

export type SlideInputGroup = {
    props: InputGroupProps;
    /**
     * Type
     */
    type: 'InputGroup';
};

export type SlideInputGroupText = {
    props: RichTextProps;
    /**
     * Type
     */
    type: 'InputGroupText';
};

export type SlideListGroup = {
    props: ListGroupProps;
    /**
     * Type
     */
    type: 'ListGroup';
};

export type SlideListGroupItem = {
    props: ListGroupItemProps;
    /**
     * Type
     */
    type: 'ListGroupItem';
};

export type SlideModal = {
    props: ModalProps;
    /**
     * Type
     */
    type: 'Modal';
};

export type SlideNav = {
    props: NavigationProps;
    /**
     * Type
     */
    type: 'Nav';
};

export type SlideNavLink = {
    props: NavigationLinkProps;
    /**
     * Type
     */
    type: 'NavLink';
};

export type SlideNavbar = {
    props: NavbarProps;
    /**
     * Type
     */
    type: 'Navbar';
};

export type SlideNavbarBrand = {
    props: NavigationLinkProps;
    /**
     * Type
     */
    type: 'NavbarBrand';
};

export type SlideNavbarCollapse = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'NavbarCollapse';
};

export type SlideNavbarToggle = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'NavbarToggle';
};

export type SlideOffcanvas = {
    props: OffcanvasProps;
    /**
     * Type
     */
    type: 'Offcanvas';
};

export type SlidePagination = {
    props: PaginationProps;
    /**
     * Type
     */
    type: 'Pagination';
};

export type SlidePaginationItem = {
    props: PaginationItemProps;
    /**
     * Type
     */
    type: 'PaginationItem';
};

export type SlideParagraph = {
    props: SlideTextProps;
    /**
     * Type
     */
    type: 'Paragraph';
};

export type SlidePlaceholder = {
    props: PlaceholderProps;
    /**
     * Type
     */
    type: 'Placeholder';
};

export type SlidePlaceholderButton = {
    props: PlaceholderButtonProps;
    /**
     * Type
     */
    type: 'PlaceholderButton';
};

export type SlidePopover = {
    props: PopoverProps;
    /**
     * Type
     */
    type: 'Popover';
};

export type SlidePracticeCheck = {
    props: PracticeCheckProps;
    /**
     * Type
     */
    type: 'PracticeCheck';
};

export type SlidePracticeInput = {
    props: PracticeInputProps;
    /**
     * Type
     */
    type: 'PracticeInput';
};

export type SlidePracticeRange = {
    props: PracticeRangeProps;
    /**
     * Type
     */
    type: 'PracticeRange';
};

export type SlidePracticeSelect = {
    props: PracticeSelectProps;
    /**
     * Type
     */
    type: 'PracticeSelect';
};

export type SlideProgress = {
    props: ProgressProps;
    /**
     * Type
     */
    type: 'Progress';
};

export type SlideProgressGroup = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'ProgressGroup';
};

export type SlideRatio = {
    props: RatioProps;
    /**
     * Type
     */
    type: 'Ratio';
};

export type SlideReveal = {
    props: RevealProps;
    /**
     * Type
     */
    type: 'Reveal';
};

export type SlideRow = {
    props: SlideRowProps;
    /**
     * Type
     */
    type: 'Row';
};

export type SlideRowProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Alignself
         */
        alignSelf?: 'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch' | null;
        /**
         * Alignment
         */
        alignment: 'start' | 'center' | 'end' | 'stretch';
        /**
         * Arialabel
         */
        ariaLabel?: string | null;
    } & ApiPhilosophySharedTypeShape12 & {
            /**
             * Colormode
             */
            colorMode?: 'light' | 'dark' | null;
            /**
             * Columns
             */
            columns?: number | null;
            /**
             * Columnslg
             */
            columnsLg?: number | null;
            /**
             * Columnsmd
             */
            columnsMd?: number | null;
            /**
             * Columnssm
             */
            columnsSm?: number | null;
            /**
             * Columnsxl
             */
            columnsXl?: number | null;
            /**
             * Columnsxxl
             */
            columnsXxl?: number | null;
            /**
             * Cssclasses
             */
            cssClasses?: string | null;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape16 & {
            /**
             * Gap
             */
            gap: number;
            /**
             * Gutterxlg
             */
            gutterXLg?: number | null;
            /**
             * Gutterxmd
             */
            gutterXMd?: number | null;
            /**
             * Gutterxsm
             */
            gutterXSm?: number | null;
            /**
             * Gutterxxl
             */
            gutterXXl?: number | null;
            /**
             * Gutterxxxl
             */
            gutterXXxl?: number | null;
            /**
             * Gutterylg
             */
            gutterYLg?: number | null;
            /**
             * Gutterymd
             */
            gutterYMd?: number | null;
            /**
             * Gutterysm
             */
            gutterYSm?: number | null;
            /**
             * Gutteryxl
             */
            gutterYXl?: number | null;
            /**
             * Gutteryxxl
             */
            gutterYXxl?: number | null;
            /**
             * Heightvalue
             */
            heightValue?: 'auto' | '25' | '50' | '75' | '100' | null;
            /**
             * Horizontalgap
             */
            horizontalGap?: number | null;
            /**
             * Id
             */
            id: string;
            /**
             * Justify
             */
            justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly' | null;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Verticalgap
             */
            verticalGap?: number | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
            /**
             * Wrap
             */
            wrap?: boolean | null;
        }
>;

export type SlideSpinner = {
    props: SpinnerProps;
    /**
     * Type
     */
    type: 'Spinner';
};

export type SlideStack = {
    props: StackProps;
    /**
     * Type
     */
    type: 'Stack';
};

export type SlideTab = {
    props: TabProps;
    /**
     * Type
     */
    type: 'Tab';
};

export type SlideTabContainer = {
    props: TabContainerProps;
    /**
     * Type
     */
    type: 'TabContainer';
};

export type SlideTabContent = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'TabContent';
};

export type SlideTabPane = {
    props: TabPaneProps;
    /**
     * Type
     */
    type: 'TabPane';
};

export type SlideTable = {
    props: TableProps;
    /**
     * Type
     */
    type: 'Table';
};

export type SlideTableBody = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'TableBody';
};

export type SlideTableCaption = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'TableCaption';
};

export type SlideTableCell = {
    props: TableCellProps;
    /**
     * Type
     */
    type: 'TableCell';
};

export type SlideTableFoot = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'TableFoot';
};

export type SlideTableHead = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'TableHead';
};

export type SlideTableHeader = {
    props: TableHeaderProps;
    /**
     * Type
     */
    type: 'TableHeader';
};

export type SlideTableRow = {
    props: BootstrapProps;
    /**
     * Type
     */
    type: 'TableRow';
};

export type SlideTabs = {
    props: TabsProps;
    /**
     * Type
     */
    type: 'Tabs';
};

export type SlideText = {
    props: SemanticTextProps;
    /**
     * Type
     */
    type: 'Text';
};

export type SlideTextProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type SlideToast = {
    props: ToastProps;
    /**
     * Type
     */
    type: 'Toast';
};

export type SlideTooltip = {
    props: TooltipProps;
    /**
     * Type
     */
    type: 'Tooltip';
};

export type SlideVideo = {
    props: VideoProps;
    /**
     * Type
     */
    type: 'Video';
};

export type SpinnerProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Alignself
         */
        alignSelf?: 'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch' | null;
        /**
         * Alignment
         */
        alignment?: 'start' | 'center' | 'end' | null;
        /**
         * Animation
         */
        animation?: 'border' | 'grow';
        /**
         * Arialabel
         */
        ariaLabel?: string | null;
    } & ApiPhilosophySharedTypeShape12 & {
            /**
             * Colormode
             */
            colorMode?: 'light' | 'dark' | null;
            /**
             * Cssclasses
             */
            cssClasses?: string | null;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Label
             */
            label?: string;
        } & ApiPhilosophySharedTypeShape0 & {
            /**
             * Rounded
             */
            rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
            /**
             * Shadow
             */
            shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
            /**
             * Size
             */
            size?: 'sm' | null;
            /**
             * Spacing
             */
            spacing?: 'compact' | 'normal' | 'relaxed' | null;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape20
>;

export type StackProps = ApiPhilosophySharedTypeObject0<
    {
        /**
         * Align
         */
        align?: 'start' | 'center' | 'end' | 'stretch';
    } & ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape54 & {
            /**
             * Directionlg
             */
            directionLg?: 'horizontal' | 'vertical' | null;
            /**
             * Directionmd
             */
            directionMd?: 'horizontal' | 'vertical' | null;
            /**
             * Directionsm
             */
            directionSm?: 'horizontal' | 'vertical' | null;
            /**
             * Directionxl
             */
            directionXl?: 'horizontal' | 'vertical' | null;
            /**
             * Directionxxl
             */
            directionXxl?: 'horizontal' | 'vertical' | null;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape16 & {
            /**
             * Gap
             */
            gap?: number;
            /**
             * Gaplg
             */
            gapLg?: number | null;
            /**
             * Gapmd
             */
            gapMd?: number | null;
            /**
             * Gapsm
             */
            gapSm?: number | null;
            /**
             * Gapxl
             */
            gapXl?: number | null;
            /**
             * Gapxxl
             */
            gapXxl?: number | null;
            /**
             * Heightvalue
             */
            heightValue?: 'auto' | '25' | '50' | '75' | '100' | null;
            /**
             * Id
             */
            id: string;
            /**
             * Justify
             */
            justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
            /**
             * Wrap
             */
            wrap?: boolean;
        }
>;

export type TabContainerProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape32 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type TabPaneProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 & {
            /**
             * Eventkey
             */
            eventKey: string;
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type TabProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape24 &
        ApiPhilosophySharedTypeShape2 & {
            /**
             * Eventkey
             */
            eventKey: string;
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape22
>;

export type TableCellProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape60 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 & {
            /**
             * Rounded
             */
            rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
            /**
             * Rowspan
             */
            rowSpan?: number;
            /**
             * Shadow
             */
            shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
            /**
             * Spacing
             */
            spacing?: 'compact' | 'normal' | 'relaxed' | null;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type TableHeaderProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape60 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 & {
            /**
             * Rounded
             */
            rounded?: '0' | '1' | '2' | '3' | '4' | '5' | 'circle' | 'pill' | null;
            /**
             * Rowspan
             */
            rowSpan?: number;
            /**
             * Scope
             */
            scope?: 'col' | 'row' | 'colgroup' | 'rowgroup';
            /**
             * Shadow
             */
            shadow?: 'none' | 'sm' | 'normal' | 'lg' | null;
            /**
             * Spacing
             */
            spacing?: 'compact' | 'normal' | 'relaxed' | null;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type TableProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Bordered
         */
        bordered?: boolean;
        /**
         * Borderless
         */
        borderless?: boolean | null;
        /**
         * Captiontop
         */
        captionTop?: boolean | null;
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Compact
         */
        compact?: boolean | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Hover
             */
            hover?: boolean;
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 & {
            /**
             * Responsive
             */
            responsive?: boolean;
            /**
             * Responsivebreakpoint
             */
            responsiveBreakpoint?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | null;
        } & ApiPhilosophySharedTypeShape19 & {
            /**
             * Striped
             */
            striped?: boolean;
            /**
             * Stripedcolumns
             */
            stripedColumns?: boolean | null;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape43
>;

export type TabsProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 &
        ApiPhilosophySharedTypeShape32 &
        ApiPhilosophySharedTypeShape2 & {
            /**
             * Fill
             */
            fill?: boolean;
        } & ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
            /**
             * Justify
             */
            justify?: boolean;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 &
        ApiPhilosophySharedTypeShape13 & {
            /**
             * Variant
             */
            variant?: 'tabs' | 'pills' | 'underline';
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;

export type ToastProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape18 & {
        /**
         * Autohide
         */
        autohide?: boolean;
    } & ApiPhilosophySharedTypeShape12 &
        ApiPhilosophySharedTypeShape33 & {
            /**
             * Delay
             */
            delay?: number;
        } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 &
        ApiPhilosophySharedTypeShape19 & {
            /**
             * Subtitle
             */
            subtitle?: string | null;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape22
>;

export type TooltipProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape10 & {
        /**
         * Colormode
         */
        colorMode?: 'light' | 'dark' | null;
        /**
         * Cssclasses
         */
        cssClasses?: string | null;
    } & ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 & {
            /**
             * Id
             */
            id: string;
        } & ApiPhilosophySharedTypeShape0 & {
            /**
             * Placement
             */
            placement?: 'top' | 'bottom' | 'start' | 'end';
        } & ApiPhilosophySharedTypeShape19 & {
            /**
             * Text
             */
            text?: string;
        } & ApiPhilosophySharedTypeShape13 &
        ApiPhilosophySharedTypeShape51
>;

export type VideoProps = ApiPhilosophySharedTypeObject0<
    ApiPhilosophySharedTypeShape18 & {
        /**
         * Autoplay
         */
        autoPlay?: boolean;
    } & ApiPhilosophySharedTypeShape12 &
        ApiPhilosophySharedTypeShape42 &
        ApiPhilosophySharedTypeShape2 &
        ApiPhilosophySharedTypeShape14 &
        ApiPhilosophySharedTypeShape63 &
        ApiPhilosophySharedTypeShape6 & {
            /**
             * Muted
             */
            muted?: boolean;
        } & ApiPhilosophySharedTypeShape1 & {
            /**
             * Poster
             */
            poster?: string;
        } & ApiPhilosophySharedTypeShape19 & {
            /**
             * Src
             */
            src?: string;
        } & ApiPhilosophySharedTypeShape13 & {
            /**
             * Verticalalign
             */
            verticalAlign?: 'baseline' | 'top' | 'middle' | 'bottom' | null;
            /**
             * Widthvalue
             */
            widthValue?: 'auto' | '25' | '50' | '75' | '100' | null;
        }
>;
