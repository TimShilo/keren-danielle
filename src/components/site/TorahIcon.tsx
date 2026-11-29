import type { ComponentType, CSSProperties } from "react";

/** Any icon of the activity menus: a lucide icon or one of the two drawn icons below. */
export type IconType = ComponentType<{ className?: string; style?: CSSProperties; "aria-hidden"?: boolean | "true" | "false" }>;

/** The foundation's own icons (SVG files), painted with the current text colour like a font icon. */
function maskIcon(src: string): IconType {
  return function MaskIcon({ className = "", style, ...rest }) {
    return (
      <span
        {...rest}
        className={`inline-block ${className}`}
        style={{
          backgroundColor: "currentColor",
          WebkitMask: `url(${src}) center / contain no-repeat`,
          mask: `url(${src}) center / contain no-repeat`,
          ...style,
        }}
      />
    );
  };
}

/** "יהדות" – a Torah scroll. */
export const TorahIcon = maskIcon("/images/home/icons/judaism.svg");
/** "חברה ורווחה" – people. */
export const SocietyIcon = maskIcon("/images/home/icons/society.svg");
