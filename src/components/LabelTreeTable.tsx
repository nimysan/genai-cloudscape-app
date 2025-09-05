'use client';
import { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Table } from 'antd';
import type { TableColumnsType } from 'antd';

interface TreeNode {
  key: string;
  name: string;
  level: number;
  children?: TreeNode[];
}

interface LabelTreeTableRef {
  expandToPath: (path: string[]) => void;
  highlightNode: (paths: string[][]) => void;
}

const LabelTreeTable = forwardRef<LabelTreeTableRef>((props, ref) => {
  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<string[]>([]);
  const [highlightedKeys, setHighlightedKeys] = useState<string[]>([]);

  useEffect(() => {
    fetch('/api/labels/tree')
      .then(res => res.json())
      .then(data => {
        const convertToTreeData = (obj: any, level = 1, parentKey = ''): TreeNode[] => {
          return Object.keys(obj).map(key => {
            const nodeKey = parentKey ? `${parentKey}-${key}` : key;
            const node: TreeNode = {
              key: nodeKey,
              name: key,
              level
            };
            
            if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
              node.children = convertToTreeData(obj[key], level + 1, nodeKey);
            }
            
            return node;
          });
        };
        
        setTreeData(convertToTreeData(data));
      });
  }, []);

  useImperativeHandle(ref, () => ({
    expandToPath: (path: string[]) => {
      const keysToExpand: string[] = [];
      let currentKey = '';
      
      path.forEach((segment, index) => {
        if (index === 0) {
          currentKey = segment;
        } else {
          currentKey += `-${segment}`;
        }
        if (index < path.length - 1) {
          keysToExpand.push(currentKey);
        }
      });
      
      setExpandedKeys(prev => [...new Set([...prev, ...keysToExpand])]);
      
      // 滚动到目标节点
      setTimeout(() => {
        const targetKey = path.join('-');
        const targetElement = document.querySelector(`[data-row-key="${targetKey}"]`);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    },
    highlightNode: (paths: string[][]) => {
      const targetKeys = paths.map(path => path.join('-'));
      setHighlightedKeys(targetKeys);
    }
  }));

  const columns: TableColumnsType<TreeNode> = [
    {
      title: 'Label Name',
      dataIndex: 'name',
      key: 'name',
      width: '70%',
      render: (text, record) => (
        <div className={`flex items-center transition-all duration-500 ${
          highlightedKeys.includes(record.key) ? 
            'bg-gradient-to-r from-yellow-300 via-orange-300 to-red-300 px-3 py-2 rounded-lg shadow-lg transform scale-105 animate-bounce border-2 border-red-400' : 
            ''
        } ${
          record.level === 1 ? 'font-semibold text-blue-700' :
          record.level === 2 ? 'font-medium text-green-600' :
          record.level === 3 ? 'text-orange-600' :
          'text-gray-600 text-sm'
        }`}>
          <span className={`inline-block w-3 h-3 rounded-full mr-2 transition-all duration-500 ${
            highlightedKeys.includes(record.key) ? 'animate-ping' : ''
          } ${
            record.level === 1 ? 'bg-blue-500' :
            record.level === 2 ? 'bg-green-500' :
            record.level === 3 ? 'bg-orange-500' :
            'bg-gray-400'
          }`}></span>
          <span className={highlightedKeys.includes(record.key) ? 'font-bold text-red-800' : ''}>{text}</span>
          {highlightedKeys.includes(record.key) && (
            <span className="ml-2 text-red-600 animate-pulse">🎯</span>
          )}
        </div>
      )
    },
    {
      title: 'Level',
      dataIndex: 'level',
      key: 'level',
      width: '30%',
      render: (level) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          level === 1 ? 'bg-blue-100 text-blue-800' :
          level === 2 ? 'bg-green-100 text-green-800' :
          level === 3 ? 'bg-orange-100 text-orange-800' :
          'bg-gray-100 text-gray-800'
        }`}>
          L{level}
        </span>
      )
    },
  ];

  return (
    <div>
      <Table
        columns={columns}
        dataSource={treeData}
        pagination={false}
        size="small"
        expandedRowKeys={expandedKeys}
        onExpand={(expanded, record) => {
          if (expanded) {
            setExpandedKeys([...expandedKeys, record.key]);
          } else {
            setExpandedKeys(expandedKeys.filter(key => key !== record.key));
          }
        }}
        scroll={{ y: 700 }}
        className="custom-tree-table"
      />
      <style jsx global>{`
        .custom-tree-table .ant-table-thead > tr > th {
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          font-weight: 600;
          color: #374151;
          border-bottom: 2px solid #e5e7eb;
        }
        .custom-tree-table .ant-table-tbody > tr:hover > td {
          background: #f0f9ff !important;
        }
        .custom-tree-table .ant-table-row-expand-icon {
          color: #3b82f6;
        }
      `}</style>
    </div>
  );
});

LabelTreeTable.displayName = 'LabelTreeTable';

export default LabelTreeTable;
export type { LabelTreeTableRef };
