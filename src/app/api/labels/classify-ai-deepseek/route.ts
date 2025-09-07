import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';

const client = new OpenAI({
  baseURL: "http://44.251.17.6:30000/v1",
  apiKey: "EMPTY",
});

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();
    
    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }
    
    // 读取CSV数据构建标签库
    const csvPath = path.join(process.cwd(), 'sample_labels.csv');
    const csvData = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvData.split('\n').slice(1).filter(line => line.trim());
    
    const labelHierarchy = lines.map(line => {
      const [, level1, level2, level3, level4] = line.split(',');
      return `${level1} > ${level2} > ${level3} > ${level4}`;
    }).join('\n');

    const prompt = `You are a text classification expert. Given the following hierarchical label system and input text, classify the text into 1 or more relevant 4-level labels.

Label Hierarchy:
${labelHierarchy}

Input Text: "${text}"

Instructions:
1. Analyze the input text carefully
2. Select 1-3 most relevant 4-level labels from the hierarchy above
3. Return ONLY a JSON array with objects containing level1, level2, level3, level4 fields
4. Do not include any explanation or additional text

Example output format:
[
  {"level1": "after-sales", "level2": "consulting services", "level3": "support documents", "level4": "Missing Documentation: Absence of required support documents"}
]`;

    const response = await client.chat.completions.create({
      model: "default",
      messages: [
        { role: "user", content: prompt }
      ],
      temperature: 0.6,
      max_tokens: 2000,
    });

    const aiResponse = response.choices[0]?.message?.content || '';
    
    // 解析AI返回的JSON
    const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]);
      return NextResponse.json(result);
    }
    
    return NextResponse.json([]);
  } catch (error) {
    console.error('DeepSeek Classification error:', error);
    return NextResponse.json({ error: 'DeepSeek Classification failed' }, { status: 500 });
  }
}
