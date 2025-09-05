import { NextRequest, NextResponse } from 'next/server';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import fs from 'fs';
import path from 'path';

const client = new BedrockRuntimeClient({ 
  region: process.env.AWS_REGION || 'us-east-1' 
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

    const command = new InvokeModelCommand({
      modelId: 'us.anthropic.claude-3-5-sonnet-20240620-v1:0',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      }),
      contentType: 'application/json',
      accept: 'application/json'
    });

    const response = await client.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));
    const aiResponse = responseBody.content[0].text;
    
    // 解析AI返回的JSON
    const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]);
      return NextResponse.json(result);
    }
    
    return NextResponse.json([]);
  } catch (error) {
    console.error('AI Classification error:', error);
    return NextResponse.json({ error: 'AI Classification failed' }, { status: 500 });
  }
}
