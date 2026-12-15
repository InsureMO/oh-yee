import clsx from 'clsx';
import React from 'react';

interface GroupProps {
  prefixCls: string;
  label: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const Group = ({ prefixCls, label, className, style }: GroupProps) => (
  <div
    className={clsx(`${prefixCls}-option-group`, className)}
    role="group"
    aria-label={typeof label === 'string' ? label : undefined}
    style={style}
  >
    {label}
  </div>
);

export default Group;
