import type { DataAttributeProps } from '../utils/types';

export interface EmptyProps extends DataAttributeProps {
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
   * Image content. Pass `null` to hide the image
   * @default built-in simple illustration
   */
  image?: React.ReactNode;
  /**
   * Description text. Pass `null` to hide the description
   * @default locale "No data"
   */
  description?: React.ReactNode;
  /**
   * Footer action area below the description
   */
  children?: React.ReactNode;
}
