# GenAI Cloudscape App

基于AI模型的客户反馈智能分类分析应用。

## 功能特性

- **多级标签分类**: 4级层次化标签系统用于客户反馈分类
- **双AI模型**: 支持AWS Bedrock Claude和DeepSeek模型
- **交互式界面**: 实时分类与可展开的标签树可视化
- **CSV标签系统**: 通过CSV配置灵活管理标签

## 本地开发

### 环境要求
- Node.js 18+
- npm

### 启动步骤
```bash
# 克隆项目
git clone <repository-url>
cd genai-cloudscape-app

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000 查看应用。

### CSV标签配置

`sample_labels.csv` 文件定义分类标签:
- **格式**: `id,level1,level2,level3,level4`
- **用途**: AI模型使用此结构对客户反馈进行分类

## EC2部署

### 1. 准备EC2实例
- 选择Amazon Linux 2或Ubuntu
- 安全组开放端口: 22 (SSH), 80 (HTTP), 443 (HTTPS)

### 2. 连接EC2并安装Node.js
```bash
# SSH连接到EC2
ssh -i your-key.pem ec2-user@your-ec2-ip

# 安装Node.js (Amazon Linux 2)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18

# 安装PM2进程管理器
npm install -g pm2
```

### 3. 部署应用
```bash
# 克隆项目
git clone <your-repo-url>
cd genai-cloudscape-app

# 安装依赖
npm install

# 构建应用
npm run build

# 使用PM2启动应用
pm2 start npm --name "genai-app" -- start

# 设置开机自启
pm2 startup
pm2 save
```

### 4. 配置Nginx反向代理 (可选)
```bash
# 安装Nginx
sudo yum install nginx -y

# 创建配置文件
sudo tee /etc/nginx/conf.d/genai-app.conf > /dev/null <<EOF
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# 启动Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

### 5. 访问应用
- 直接访问: `http://your-ec2-ip:3000`
- 通过Nginx: `http://your-ec2-ip` 或 `http://your-domain.com`

## 使用方法

1. **选择模型**: DeepSeek (默认) 或 Bedrock Claude
2. **输入文本**: 输入客户反馈或选择示例
3. **分类**: 点击"分类文本"获取AI分类结果
4. **查看结果**: 在表格和树形图中查看匹配标签

## 技术栈

- Next.js 15, React 19, Tailwind CSS, Ant Design
- AWS Bedrock Claude, DeepSeek
- Next.js API Routes
