'use client';
import { useState, useEffect } from 'react';

interface TreeNode {
  id: string;
  name: string;
  level: number;
  children?: TreeNode[];
  isLoaded?: boolean;
  isExpanded?: boolean;
}

export default function LabelTree() {
  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [labelData, setLabelData] = useState<any>(null);

  useEffect(() => {
    fetch('/api/labels/tree')
      .then(res => res.json())
      .then(data => {
        setLabelData(data);
        const level1Nodes = Object.keys(data).map(key => ({
          id: key,
          name: key,
          level: 1,
          isLoaded: false,
          isExpanded: false
        }));
        setTreeData(level1Nodes);
      });
  }, []);

  const toggleNode = (nodeId: string, level: number) => {
    setTreeData(prev => {
      const newTree = [...prev];
      updateNode(newTree, nodeId, level);
      return newTree;
    });
  };

  const updateNode = (nodes: TreeNode[], targetId: string, targetLevel: number) => {
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i].id === targetId && nodes[i].level === targetLevel) {
        if (!nodes[i].isLoaded && nodes[i].level < 4) {
          nodes[i].children = loadChildren(nodes[i]);
          nodes[i].isLoaded = true;
        }
        nodes[i].isExpanded = !nodes[i].isExpanded;
        return;
      }
      if (nodes[i].children) {
        updateNode(nodes[i].children, targetId, targetLevel);
      }
    }
  };

  const loadChildren = (node: TreeNode): TreeNode[] => {
    let current = labelData;
    
    if (node.level === 1) {
      current = current[node.name];
    } else {
      const path = node.id.split('|');
      for (const segment of path) {
        current = current[segment];
      }
    }

    if (!current || typeof current === 'boolean') return [];

    return Object.keys(current).map(key => ({
      id: node.level === 1 ? key : `${node.id}|${key}`,
      name: key,
      level: node.level + 1,
      isLoaded: false,
      isExpanded: false
    }));
  };

  const renderNode = (node: TreeNode, depth = 0) => (
    <div key={node.id} style={{ marginLeft: depth * 20 }}>
      <div 
        className="flex items-center py-1 cursor-pointer hover:bg-gray-100"
        onClick={() => toggleNode(node.id, node.level)}
      >
        <span className="mr-2 w-4 text-center">
          {node.level < 4 ? (node.isExpanded ? '▼' : '▶') : '•'}
        </span>
        <span className="text-sm">{node.name}</span>
      </div>
      {node.isExpanded && node.children?.map(child => renderNode(child, depth + 1))}
    </div>
  );

  return (
    <div className="border rounded p-4 max-h-96 overflow-auto">
      <h3 className="font-semibold mb-4">Label Tree (Lazy Loading)</h3>
      {treeData.map(node => renderNode(node))}
    </div>
  );
}
