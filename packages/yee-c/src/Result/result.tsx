import clsx from 'clsx';
import React, { useContext } from 'react';
import { GlobalContext } from '../Config-Provider';
import mergeContextToProps from '../utils/mergeContextToProps';
import type { ResultProps, ResultStatus } from './interface';

import './style/index.less';

const CircleIcon = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 72 72" aria-hidden="true" focusable="false">
    <circle cx="36" cy="36" r="36" fill="currentColor" />
    {children}
  </svg>
);

const CodeIcon = ({
  prefixCls,
  status,
}: {
  prefixCls: string;
  status: ResultStatus;
}) => <span className={`${prefixCls}-code`}>{status}</span>;

const renderStatusIcon = (
  status: ResultStatus,
  prefixCls: string,
): React.ReactNode => {
  switch (status) {
    case 'success':
      return (
        <CircleIcon>
          <polyline
            className={`${prefixCls}-glyph-stroke`}
            points="23,37 32,46 49,27"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </CircleIcon>
      );
    case 'error':
      return (
        <CircleIcon>
          <path
            className={`${prefixCls}-glyph-stroke`}
            d="M27 27 L45 45 M45 27 L27 45"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </CircleIcon>
      );
    case 'info':
      return (
        <CircleIcon>
          <circle className={`${prefixCls}-glyph`} cx="36" cy="23" r="4.5" />
          <rect
            className={`${prefixCls}-glyph`}
            x="32"
            y="32"
            width="8"
            height="19"
            rx="4"
          />
        </CircleIcon>
      );
    case 'warning':
      return (
        <svg viewBox="0 0 72 72" aria-hidden="true" focusable="false">
          <polygon
            points="36,8 66,61 6,61"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinejoin="round"
          />
          <rect
            className={`${prefixCls}-glyph`}
            x="32"
            y="27"
            width="8"
            height="17"
            rx="4"
          />
          <circle className={`${prefixCls}-glyph`} cx="36" cy="51" r="4.5" />
        </svg>
      );
    case '404':
    case '403':
    case '500':
      return <CodeIcon prefixCls={prefixCls} status={status} />;
  }
};

const Result: React.FC<ResultProps> = (baseprops) => {
  const { result } = useContext(GlobalContext);
  const props = mergeContextToProps(baseprops, result);
  const {
    prefixCls = 'yee-result',
    className,
    style,
    status = 'info',
    icon,
    title,
    subTitle,
    extra,
    children,
    ...rest
  } = props;

  const cls = clsx(prefixCls, className);

  const iconNode =
    icon === undefined ? renderStatusIcon(status, prefixCls) : icon;

  return (
    <div {...rest} className={cls} style={style}>
      {iconNode !== null && (
        <div
          className={clsx(`${prefixCls}-icon`, `${prefixCls}-icon-${status}`)}
        >
          {iconNode}
        </div>
      )}
      {title !== null && title !== undefined && (
        <div className={`${prefixCls}-title`}>{title}</div>
      )}
      {subTitle !== null && subTitle !== undefined && (
        <div className={`${prefixCls}-subtitle`}>{subTitle}</div>
      )}
      {extra !== null && extra !== undefined && (
        <div className={`${prefixCls}-extra`}>{extra}</div>
      )}
      {children !== null && children !== undefined && (
        <div className={`${prefixCls}-content`}>{children}</div>
      )}
    </div>
  );
};

export default Result;
