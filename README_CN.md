# GenAI Cloudscape App

基于AI模型的客户反馈智能分类分析应用。

## 功能特性

- **多级标签分类**: 4级层次化标签系统用于客户反馈分类
- **双AI模型**: 支持AWS Bedrock Claude和DeepSeek模型
- **交互式界面**: 实时分类与可展开的标签树可视化
- **CSV标签系统**: 通过CSV配置灵活管理标签

## 快速开始

### 环境要求

- Node.js 18+ 
- npm 或 yarn
- AWS凭证 (用于Bedrock Claude)

### 安装步骤

1. 克隆仓库:
```bash
git clone <repository-url>
cd genai-cloudscape-app
```

2. 安装依赖:
```bash
npm install
```

3. 设置环境变量:
```bash
cp .env.local.example .env.local
# 编辑 .env.local 添加你的AWS凭证
```

### 开发环境

启动开发服务器:
```bash
npm run dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 查看应用。

### CSV标签配置

`sample_labels.csv` 文件包含层次化标签系统:
- **格式**: `id,level1,level2,level3,level4`
- **用途**: 定义客户反馈的分类类别
- **使用**: AI模型使用此结构将输入文本分类到相应类别

CSV结构示例:
```csv
id,level1,level2,level3,level4
1,after-sales,consulting services,support documents,Missing Documentation
2,product,quality,defects,Manufacturing Defect
```

## API接口

- `/api/labels/tree` - 获取标签层次树
- `/api/labels/classify-ai` - 使用AWS Bedrock Claude分类文本
- `/api/labels/classify-ai-deepseek` - 使用DeepSeek模型分类文本

## 测试环境

### 本地测试
```bash
npm run dev
```
- 访问 http://localhost:3000
- 支持热重载开发
- 使用界面提供的示例文本

### 模型测试
1. **Bedrock Claude**: 需要在 `.env.local` 中配置AWS凭证
2. **DeepSeek**: 使用外部API端点 (在代码中配置)

## 生产环境

### 构建生产版本
```bash
npm run build
npm start
```

### 部署到Vercel
```bash
# 安装Vercel CLI
npm i -g vercel

# 部署
vercel --prod
```

### 部署到EC2

1. **启动EC2实例**
```bash
# 选择Amazon Linux 2或Ubuntu
# 安全组: 允许HTTP (80), HTTPS (443), SSH (22)
```

2. **在EC2上安装Node.js**
```bash
# Amazon Linux 2
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18

# Ubuntu
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. **安装PM2 (进程管理器)**
```bash
npm install -g pm2
```

4. **部署应用**
```bash
# 克隆仓库
git clone <your-repo-url>
cd genai-cloudscape-app

# 安装依赖
npm install

# 构建应用
npm run build

# 使用PM2启动
pm2 start npm --name "genai-app" -- start
pm2 startup
pm2 save
```

5. **设置Nginx (可选)**
```bash
# 安装Nginx
sudo yum install nginx  # Amazon Linux
# 或
sudo apt install nginx  # Ubuntu

# 配置Nginx
sudo nano /etc/nginx/sites-available/genai-app
```

Nginx配置:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

6. **启用和启动服务**
```bash
sudo ln -s /etc/nginx/sites-available/genai-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 生产环境变量
- `AWS_REGION`: Bedrock的AWS区域
- `AWS_ACCESS_KEY_ID`: AWS访问密钥
- `AWS_SECRET_ACCESS_KEY`: AWS密钥

## 项目结构

```
src/
├── app/
│   ├── api/labels/          # API路由
│   ├── page.tsx             # 主应用页面
│   └── layout.tsx           # 应用布局
├── components/
│   └── LabelTreeTable.tsx   # 标签树可视化
└── ...
```

## 使用方法

1. **选择模型**: 在DeepSeek (默认) 和 Bedrock Claude之间选择
2. **输入文本**: 输入客户反馈文本或使用提供的示例
3. **分类**: 点击"分类文本"获取AI驱动的分类结果
4. **查看结果**: 在表格和树形格式中查看匹配的标签

## 技术栈

- **前端**: Next.js 15, React 19, Tailwind CSS, Ant Design
- **AI模型**: AWS Bedrock Claude, DeepSeek
- **API**: Next.js API Routes
- **部署**: Vercel Platform
