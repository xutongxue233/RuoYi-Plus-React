import React from 'react';

interface InnerLinkProps {
  src: string;
}

const InnerLink: React.FC<InnerLinkProps> = ({ src }) => {
  return (
    <iframe
      src={src}
      style={{
        width: '100%',
        height: '100%',
        border: 'none',
        minHeight: 'calc(100vh - 56px)',
      }}
      title={src}
    />
  );
};

export default InnerLink;
