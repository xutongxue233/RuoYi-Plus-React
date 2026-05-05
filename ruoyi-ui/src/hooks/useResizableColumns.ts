import type { ProColumns } from '@ant-design/pro-components';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ResizableTitle from '@/components/ResizableTitle';

const STORAGE_PREFIX = 'rt-cw:';

/** 没有 width 的列在计算 totalWidth 时取的兜底值 */
const DEFAULT_COL_WIDTH = 120;

/** 取列的唯一 key */
function getColumnKey(col: any): string {
  if (col.key) return String(col.key);
  if (col.dataIndex) {
    return Array.isArray(col.dataIndex) ? col.dataIndex.join('.') : String(col.dataIndex);
  }
  return col.title ? String(col.title) : '';
}

/** localStorage 读取（容错） */
function readWidths(storageKey: string): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + storageKey);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/** localStorage 写入（容错） */
function writeWidths(storageKey: string, widths: Record<string, number>) {
  try {
    localStorage.setItem(STORAGE_PREFIX + storageKey, JSON.stringify(widths));
  } catch {
    // ignore quota / privacy mode
  }
}

interface UseResizableOptions {
  /** localStorage 持久化的 key（一般用页面 path） */
  storageKey: string;
  /** 全局最小列宽 */
  minWidth?: number;
}

interface UseResizableResult<T> {
  /** 注入了 onHeaderCell + 受控 width 的列 */
  columns: ProColumns<T>[];
  /** 注入到 ProTable.components 让表头可拖拽 */
  components: {
    header: { cell: typeof ResizableTitle };
  };
  /**
   * 直接给 ProTable.scroll 用的对象。
   * x = 所有列宽实时总和；任意一列被拖大时 x 也会增大，触发"表格内"横向滚动而不是压缩其他列。
   */
  scroll: { x: number };
  /** 仅 x 数值，便于自行组合 scroll（例如外加 y） */
  totalWidth: number;
}

/**
 * 让 ProTable / Table 的列支持拖拽调整宽度，并按 storageKey 持久化到 localStorage。
 *
 * 用法：
 * ```tsx
 * const { columns, components, scroll } = useResizableColumns(rawColumns, { storageKey: 'system/user' });
 * <ProTable columns={columns} components={components} scroll={scroll} ... />
 * ```
 *
 * 规则：
 * - 操作列（valueType='option'）默认不参与拖拽，但宽度计入 totalWidth
 * - 没有 width 的列不参与拖拽，按 DEFAULT_COL_WIDTH 计入 totalWidth
 * - 拖大某列 → totalWidth 增大 → table 整体变宽 → 在容器内出现横向滚动条（不会压缩其他列）
 */
export function useResizableColumns<T>(
  initialColumns: ProColumns<T>[],
  options: UseResizableOptions,
): UseResizableResult<T> {
  const { storageKey, minWidth = 60 } = options;

  // 持久化的列宽覆盖
  const [widths, setWidths] = useState<Record<string, number>>(() => readWidths(storageKey));

  // debounce 写入
  const writeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (writeTimerRef.current) clearTimeout(writeTimerRef.current);
    writeTimerRef.current = setTimeout(() => writeWidths(storageKey, widths), 200);
    return () => {
      if (writeTimerRef.current) clearTimeout(writeTimerRef.current);
    };
  }, [widths, storageKey]);

  const handleResize = useCallback((key: string, newWidth: number) => {
    setWidths((prev) => ({ ...prev, [key]: newWidth }));
  }, []);

  const columns = useMemo<ProColumns<T>[]>(() => {
    return initialColumns.map((col) => {
      const key = getColumnKey(col);
      const isOption = (col as any).valueType === 'option';
      const baseWidth =
        typeof col.width === 'number' ? col.width : undefined;
      // 操作列不参与拖拽；其他列没有 width 时也不拖拽
      if (isOption || baseWidth == null) {
        return col;
      }
      const realWidth = widths[key] ?? baseWidth;
      return {
        ...col,
        width: realWidth,
        onHeaderCell: (column: any) =>
          ({
            ...((col as any).onHeaderCell?.(column) || {}),
            width: realWidth,
            minWidth,
            resizable: true,
            onResize: (next: number) => handleResize(key, next),
          }) as any,
      } as ProColumns<T>;
    });
  }, [initialColumns, widths, minWidth, handleResize]);

  /**
   * 实时总宽：用 columns（已套用 widths 覆盖）累加。
   * - 数值 width：直接加
   * - 非数值或无 width：按 DEFAULT_COL_WIDTH 兜底
   */
  const totalWidth = useMemo(() => {
    return columns.reduce((sum, col) => {
      const w = (col as any).width;
      return sum + (typeof w === 'number' ? w : DEFAULT_COL_WIDTH);
    }, 0);
  }, [columns]);

  const components = useMemo(
    () => ({
      header: { cell: ResizableTitle },
    }),
    [],
  );

  const scroll = useMemo(() => ({ x: totalWidth }), [totalWidth]);

  return { columns, components, scroll, totalWidth };
}

export default useResizableColumns;
