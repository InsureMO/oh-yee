import type { DataAttributeProps } from '../utils/types';

export type ResultStatus =
  | 'success'
  | 'error'
  | 'info'
  | 'warning'
  | '404'
  | '403'
  | '500';

export interface ResultProps extends DataAttributeProps {
  /**
   * Custom class name prefix
   */
  prefixCls?: string;
  /**
   * Custom root class name
   */
  className?: string;
  /**
   * Custom root style
   */
  style?: React.CSSProperties;
  /**
   * Result status, decides the built-in icon and its color
   * @default info
   */
  status?: ResultStatus;
  /**
   * Custom icon node, replaces the built-in status icon and inherits the
   * status color tint. Pass `null` to hide
   */
  icon?: React.ReactNode;
  /**
   * Main title
   */
  title?: React.ReactNode;
  /**
   * Secondary text below the title
   */
  subTitle?: React.ReactNode;
  /**
   * Action area, usually buttons
   */
  extra?: React.ReactNode;
  /**
   * Additional content below the actions
   */
  children?: React.ReactNode;
}
