import clsx from 'clsx';
import React, { useContext } from 'react';
import { GlobalContext } from '../Config-Provider';
import { useLocale } from '../locale';
import mergeContextToProps from '../utils/mergeContextToProps';
import type { EmptyProps } from './interface';

import './style/index.less';

const SimpleImage = () => (
  <svg
    viewBox="0 0 64 41"
    fill="currentColor"
    aria-hidden="true"
    focusable="false"
    data-icon="empty-simple"
  >
    <ellipse cx="32" cy="37" rx="27" ry="4" opacity="0.08" />
    <rect x="17" y="2" width="36" height="30" rx="3" opacity="0.18" />
    <rect x="12" y="6" width="36" height="30" rx="3" opacity="0.45" />
    <rect x="18" y="14" width="24" height="3" rx="1.5" opacity="0.8" />
    <rect x="18" y="21" width="16" height="3" rx="1.5" opacity="0.8" />
    <rect x="18" y="27.5" width="20" height="2" rx="1" opacity="0.5" />
  </svg>
);

const Empty: React.FC<EmptyProps> = (baseprops) => {
  const { empty } = useContext(GlobalContext);
  const props = mergeContextToProps(baseprops, empty);
  const {
    prefixCls = 'yee-empty',
    className,
    style,
    image,
    description,
    children,
    ...rest
  } = props;

  const { locale } = useLocale();

  const cls = clsx(prefixCls, className);

  const imageNode = image === undefined ? <SimpleImage /> : image;
  const descNode =
    description === undefined ? locale.empty.description : description;

  return (
    <div {...rest} className={cls} style={style}>
      {imageNode !== null && (
        <div className={`${prefixCls}-image`}>{imageNode}</div>
      )}
      {descNode !== null && (
        <div className={`${prefixCls}-description`}>{descNode}</div>
      )}
      {children && <div className={`${prefixCls}-footer`}>{children}</div>}
    </div>
  );
};

export default Empty;
