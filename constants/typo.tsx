import type { ComponentPropsWithoutRef, ReactElement } from "react";

export function Text(props: ComponentPropsWithoutRef<"p">): ReactElement {
  return <p {...props} />;
}

type HeadingProps = ComponentPropsWithoutRef<"h1"> & {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
};

export function Heading({ as: Tag = "h2", ...props }: HeadingProps): ReactElement {
  return <Tag {...props} />;
}
