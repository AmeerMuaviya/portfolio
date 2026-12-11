import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";
import { Icon, type IconName } from "./icons/Icon";

type CommonProps = {
  variant?: "glass" | "solid";
  icon?: IconName;
  children: ReactNode;
  className?: string;
};

type LinkProps = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type NativeButtonProps = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export type ButtonProps = LinkProps | NativeButtonProps;

export function Button(props: ButtonProps) {
  const { variant = "glass", icon, children, className, ...rest } = props;
  const classes = [styles.button, variant === "solid" ? styles.solid : styles.glass, icon && styles.withIcon, className]
    .filter(Boolean)
    .join(" ");
  const tone = variant === "solid" ? "ink" : "paper";
  const eager = typeof props.href === "string" && props.href.startsWith("#");
  const content = (
    <>
      {icon ? <Icon name={icon} tone={tone} eager={eager} /> : null}
      {icon === "copy" ? <Icon name="check" tone={tone} preload /> : null}
      {children}
    </>
  );

  if (typeof props.href === "string") {
    const { href, ...anchorProps } = rest as AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
    return (
      <a href={href} className={classes} data-magnet="" {...anchorProps}>
        {content}
      </a>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={buttonProps.type ?? "button"} className={classes} data-magnet="" {...buttonProps}>
      {content}
    </button>
  );
}
