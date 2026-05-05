import { useCallback, useEffect, useState } from 'react';
import { getDictDataByType } from '@/services/ruoyi';

/** 字典缓存 - 模块级，全局共享 */
const dictCache: Record<string, RuoYi.SysDictDataVo[]> = {};

/** 进行中的请求缓存 - 防止并发重复请求 */
const pendingRequests: Record<string, Promise<RuoYi.SysDictDataVo[]> | undefined> = {};

/**
 * 加载单个字典 (带缓存与请求去重)
 * - 首次加载从后端获取
 * - 重复调用直接返回缓存
 * - 同一字典并发调用复用同一个 Promise
 */
async function loadDict(dictType: string, force = false): Promise<RuoYi.SysDictDataVo[]> {
  if (!force && dictCache[dictType]) {
    return dictCache[dictType];
  }
  const inflight = pendingRequests[dictType];
  if (!force && inflight) {
    return inflight;
  }
  const promise = getDictDataByType(dictType)
    .then((res) => {
      const data = res.data || [];
      dictCache[dictType] = data;
      return data;
    })
    .finally(() => {
      delete pendingRequests[dictType];
    });
  pendingRequests[dictType] = promise;
  return promise;
}

/**
 * Umi Model 全局字典 Hook
 *
 * 用法：
 *   const { dict, loadDicts, refresh } = useModel('dict');
 *   useEffect(() => { loadDicts(['sys_normal_disable', 'sys_user_sex']); }, []);
 *   dict['sys_normal_disable'] // -> SysDictDataVo[]
 */
export default function useDictModel() {
  const [dict, setDict] = useState<Record<string, RuoYi.SysDictDataVo[]>>({ ...dictCache });

  const loadDicts = useCallback(async (types: string[]) => {
    const uniq = Array.from(new Set(types.filter(Boolean)));
    if (!uniq.length) return;
    const results = await Promise.all(uniq.map((t) => loadDict(t)));
    setDict((prev) => {
      const next = { ...prev };
      uniq.forEach((t, i) => {
        next[t] = results[i];
      });
      return next;
    });
  }, []);

  const refresh = useCallback(async (types: string[]) => {
    const uniq = Array.from(new Set(types.filter(Boolean)));
    if (!uniq.length) return;
    const results = await Promise.all(uniq.map((t) => loadDict(t, true)));
    setDict((prev) => {
      const next = { ...prev };
      uniq.forEach((t, i) => {
        next[t] = results[i];
      });
      return next;
    });
  }, []);

  return { dict, loadDicts, refresh };
}

/**
 * 便捷 Hook：在组件中声明所需字典类型，自动加载并返回字典数据。
 *
 *   const dict = useDict('sys_normal_disable', 'sys_user_sex');
 *   dict.sys_normal_disable; // -> SysDictDataVo[] | undefined
 */
export function useDict(...dictTypes: string[]) {
  const [data, setData] = useState<Record<string, RuoYi.SysDictDataVo[]>>(() => {
    const init: Record<string, RuoYi.SysDictDataVo[]> = {};
    dictTypes.forEach((t) => {
      if (dictCache[t]) init[t] = dictCache[t];
    });
    return init;
  });

  useEffect(() => {
    let cancelled = false;
    const types = dictTypes.filter(Boolean);
    if (!types.length) return;
    Promise.all(types.map((t) => loadDict(t))).then((results) => {
      if (cancelled) return;
      setData((prev) => {
        const next = { ...prev };
        types.forEach((t, i) => {
          next[t] = results[i];
        });
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dictTypes.join(',')]);

  return data;
}
