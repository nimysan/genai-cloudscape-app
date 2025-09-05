import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();
    
    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }
    
    const csvPath = path.join(process.cwd(), 'sample_labels.csv');
    const csvData = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvData.split('\n').slice(1).filter(line => line.trim());
    
    const matches: any[] = [];
    
    lines.forEach(line => {
      const [, level1, level2, level3, level4] = line.split(',');
      if (!level4) return;
      
      const keywords = level4.toLowerCase().split(/[\s:,-]+/);
      const textLower = text.toLowerCase();
      
      let score = 0;
      keywords.forEach(keyword => {
        if (keyword.length > 2 && textLower.includes(keyword)) {
          score += keyword.length;
        }
      });
      
      if (score > 0) {
        matches.push({ 
          level1, 
          level2, 
          level3, 
          level4, 
          score 
        });
      }
    });
    
    // 按分数排序并返回前3个匹配结果
    const topMatches = matches
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(({ score, ...match }) => match);
    
    return NextResponse.json(topMatches.length > 0 ? topMatches : []);
  } catch (error) {
    return NextResponse.json({ error: 'Classification failed' }, { status: 500 });
  }
}
