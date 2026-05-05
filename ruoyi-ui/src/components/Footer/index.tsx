import { GithubOutlined } from '@ant-design/icons';
import { DefaultFooter } from '@ant-design/pro-components';
import React from 'react';

const Footer: React.FC = () => {
  const year = new Date().getFullYear();
  return (
    <DefaultFooter
      style={{ background: 'none' }}
      copyright={`Copyright © ${year} RuoYi-Vue-Plus All Rights Reserved`}
      links={[
        {
          key: 'gitee',
          title: 'Gitee',
          href: 'https://gitee.com/dromara/RuoYi-Vue-Plus',
          blankTarget: true,
        },
        {
          key: 'github',
          title: <GithubOutlined />,
          href: 'https://github.com/dromara/RuoYi-Vue-Plus',
          blankTarget: true,
        },
        {
          key: 'doc',
          title: '文档',
          href: 'https://plus-doc.dromara.org',
          blankTarget: true,
        },
      ]}
    />
  );
};

export default Footer;
