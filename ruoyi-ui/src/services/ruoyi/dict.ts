import { request } from '@umijs/max';

/**
 * 根据字典类型查询字典数据
 *
 * 后端接口: GET /system/dict/data/type/{dictType}
 * 返回: R<List<SysDictDataVo>>，按 dictSort 排序，无需鉴权
 */
export async function getDictDataByType(dictType: string) {
  return request<RuoYi.R<RuoYi.SysDictDataVo[]>>(`/system/dict/data/type/${dictType}`, {
    method: 'GET',
  });
}
