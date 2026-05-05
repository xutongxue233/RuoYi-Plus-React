import React, { useRef, useState } from 'react';
import './style.css';

interface ResizableTitleProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  /** 当前列宽（受控） */
  width?: number;
  /** 拖动结束回调，传入新宽度 */
  onResize?: (newWidth: number) => void;
  /** 最小列宽，默认 60 */
  minWidth?: number;
  /** 是否启用拖拽（操作列等可禁用） */
  resizable?: boolean;
}

/**
 * 可拖拽列宽的表头单元格
 * - 通过 components.header.cell 注入到 antd Table
 * - mousedown 监听 window 的 mousemove/mouseup，实时更新宽度
 */
const ResizableTitle: React.FC<ResizableTitleProps> = ({
  width,
  onResize,
  minWidth = 60,
  resizable = true,
  className,
  style,
  children,
  ...rest
}) => {
  const [dragging, setDragging] = useState(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);

  // 没有 width 或不可拖拽 -> 退化为普通 <th>
  if (!resizable || width == null) {
    return (
      <th {...rest} className={className} style={style}>
        {children}
      </th>
    );
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    startXRef.current = e.clientX;
    startWidthRef.current = width;
    setDragging(true);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';

    const handleMove = (ev: MouseEvent) => {
      const delta = ev.clientX - startXRef.current;
      const next = Math.max(minWidth, startWidthRef.current + delta);
      onResize?.(next);
    };
    const handleUp = () => {
      setDragging(false);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
  };

  return (
    <th
      {...rest}
      className={`${className ?? ''} resizable-th`}
      style={{ ...style, width }}
    >
      {children}
      <span
        className={`col-resize-handle${dragging ? ' dragging' : ''}`}
        onMouseDown={handleMouseDown}
      />
    </th>
  );
};

export default ResizableTitle;
