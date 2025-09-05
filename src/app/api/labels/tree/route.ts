import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const csvPath = path.join(process.cwd(), 'sample_labels.csv');
    const csvData = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvData.split('\n').slice(1).filter(line => line.trim());
    
    const tree: any = {};
    
    lines.forEach(line => {
      const [, level1, level2, level3, level4] = line.split(',');
      if (!level1) return;
      
      if (!tree[level1]) tree[level1] = {};
      if (level2 && !tree[level1][level2]) tree[level1][level2] = {};
      if (level3 && !tree[level1][level2][level3]) tree[level1][level2][level3] = {};
      if (level4) tree[level1][level2][level3][level4] = true;
    });
    
    return NextResponse.json(tree);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to load labels' }, { status: 500 });
  }
}
