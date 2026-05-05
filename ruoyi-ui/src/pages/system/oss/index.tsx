import { DeleteOutlined, DownloadOutlined, UploadOutlined } from '@ant-design/icons';
import { ActionType, PageContainer, ProColumns, ProTable } from '@ant-design/pro-components';
import { request } from '@umijs/max';
import { App, Button, Image, Popconfirm, Upload } from 'antd';
import React, { useRef, useState } from 'react';
import { CLIENT_ID } from '@/requestErrorConfig';
import useResizableColumns from '@/hooks/useResizableColumns';

interface SysOss {
  ossId: number;
  fileName: string;
  originalName: string;
  fileSuffix: string;
  url: string;
  ext1: string;
  createTime: string;
  createByName: string;
  service: string;
}

const isImage = (suffix?: string) => /^\.?(png|jpg|jpeg|gif|bmp|webp|svg)$/i.test(suffix || '');

const Oss: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const { message } = App.useApp();
  const [selectedRowKeys, setSelectedRowKeys] = useState<number[]>([]);

  const handleDelete = async (ids: string) => {
    try {
      await request(`/resource/oss/${ids}`, { method: 'DELETE' });
      message.success('删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reload();
    } catch {}
  };

  const columns: ProColumns<SysOss>[] = [
    { title: '编号', dataIndex: 'ossId', width: 80, search: false },
    { title: '文件名', dataIndex: 'fileName', width: 200, ellipsis: true },
    { title: '原文件名', dataIndex: 'originalName', width: 200, ellipsis: true },
    { title: '后缀', dataIndex: 'fileSuffix', width: 90, search: false },
    {
      title: '预览',
      dataIndex: 'url',
      width: 100,
      search: false,
      render: (_, r) =>
        isImage(r.fileSuffix) ? (
          <Image src={r.url} width={48} height={48} style={{ objectFit: 'cover' }} />
        ) : (
          '-'
        ),
    },
    { title: '上传人', dataIndex: 'createByName', width: 110, search: false },
    { title: '服务商', dataIndex: 'service', width: 100, search: false },
    { title: '上传时间', dataIndex: 'createTime', width: 170, valueType: 'dateTimeRange',
      search: { transform: (v: any) => ({ params: { beginTime: v?.[0], endTime: v?.[1] } }) },
      render: (_, r) => r.createTime },
    {
      title: '操作',
      width: 160,
      fixed: 'right',
      search: false,
      render: (_, r) => (
        <>
          <Button type="link" size="small" icon={<DownloadOutlined />} href={`/api/resource/oss/download/${r.ossId}`} target="_blank">
            下载
          </Button>
          <Popconfirm title="确认删除？" onConfirm={() => handleDelete(String(r.ossId))}>
            <Button type="link" danger size="small" icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const { columns: resizableColumns, components, scroll } = useResizableColumns(columns, {
    storageKey: 'system/oss',
  });

  return (
    <PageContainer>
      <ProTable<SysOss>
        actionRef={actionRef}
        rowKey="ossId"
        columns={resizableColumns}
        components={components}
        scroll={scroll}
        request={async (params) => {
          const { current, pageSize, ...rest } = params;
          const res = await request<any>('/resource/oss/list', {
            method: 'GET',
            params: { pageNum: current, pageSize, ...rest },
          });
          return res;
        }}
        rowSelection={{ selectedRowKeys, onChange: (keys) => setSelectedRowKeys(keys as number[]) }}
        toolBarRender={() => [
          <Upload
            key="upload"
            name="file"
            action="/api/resource/oss/upload"
            headers={{
              Authorization: `Bearer ${localStorage.getItem('Access-Token')}`,
              clientid: CLIENT_ID,
            }}
            showUploadList={false}
            onChange={(info) => {
              if (info.file.status === 'done') {
                message.success('上传成功');
                actionRef.current?.reload();
              } else if (info.file.status === 'error') {
                message.error('上传失败');
              }
            }}
          >
            <Button type="primary" icon={<UploadOutlined />}>
              上传文件
            </Button>
          </Upload>,
          <Popconfirm
            key="batchDel"
            title={`确认删除选中的 ${selectedRowKeys.length} 项？`}
            disabled={!selectedRowKeys.length}
            onConfirm={() => handleDelete(selectedRowKeys.join(','))}
          >
            <Button danger icon={<DeleteOutlined />} disabled={!selectedRowKeys.length}>
              批量删除
            </Button>
          </Popconfirm>,
          <Button
            key="config"
            onClick={() => {
              window.location.href = '/system/oss-config/index';
            }}
          >
            配置管理
          </Button>,
        ]}
      />
    </PageContainer>
  );
};

export default Oss;
