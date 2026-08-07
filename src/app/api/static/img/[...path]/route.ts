import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// 构建文件名映射表：原始名 → 实际带hash的文件名
// 因为 webpack 打包时给每个文件加了 content hash
// 例如: "1.jpeg" 实际是 "1.c2b47de3.jpeg"
let imageMap: Map<string, string> | null = null;

function buildImageMap(): Map<string, string> {
  if (imageMap) return imageMap;

  const imgDir = path.join(process.cwd(), '..', 'img');
  imageMap = new Map();

  if (!fs.existsSync(imgDir)) return imageMap;

  const files = fs.readdirSync(imgDir);
  const hashPattern = /^(.+)\.([a-f0-9]{7,10})\.(\w+)$/i;

  for (const file of files) {
    // 直接映射：文件名即key
    imageMap.set(file, file);

    // 尝试剥离hash → 生成原始名映射
    const match = file.match(hashPattern);
    if (match) {
      const baseName = match[1] + '.' + match[3]; // e.g. "1.jpeg"
      const ext = match[3].toLowerCase();
      // 只映射图片扩展名
      if (['jpeg', 'jpg', 'png', 'webp', 'gif', 'svg'].includes(ext)) {
        // 保留找到的第一个匹配（优先级更高的是较小的hash）
        if (!imageMap.has(baseName)) {
          imageMap.set(baseName, file);
        }
      }
    }
  }

  return imageMap;
}

/**
 * GET /api/static/img/[...path]
 * 提供静态图片文件，从父项目 img 目录读取
 * 自动处理 webpack content-hash 文件名映射
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: pathSegments } = await params;
  const relativePath = pathSegments.join('/');

  // 安全检查：防止路径穿越
  if (relativePath.includes('..')) {
    return new NextResponse('Forbidden', { status: 403 });
  }

  const imgDir = path.join(process.cwd(), '..', 'img');
  const exactPath = path.join(imgDir, relativePath);

  // 1. 精确匹配
  if (fs.existsSync(exactPath)) {
    const stats = fs.statSync(exactPath);
    if (stats.isFile()) {
      return serveFile(exactPath);
    }
  }

  // 2. 前缀映射匹配 (webpack content-hash 文件名)
  const map = buildImageMap();
  const mappedName = map.get(relativePath);
  if (mappedName && mappedName !== relativePath) {
    const mappedPath = path.join(imgDir, mappedName);
    if (fs.existsSync(mappedPath)) {
      return serveFile(mappedPath);
    }
  }

  // 3. 模糊匹配：如果路径中有空格等特殊字符，尝试在该目录下前缀匹配
  const fileName = path.basename(relativePath);
  const baseWithoutExt = fileName.replace(/\.\w+$/, '');

  if (fs.existsSync(imgDir)) {
    const files = fs.readdirSync(imgDir);
    // 按前缀匹配（忽略大小写和空格差异）
    const match = files.find((f) => {
      const fLower = f.toLowerCase().replace(/\s+/g, '');
      const qLower = fileName.toLowerCase().replace(/\s+/g, '');
      return fLower.startsWith(qLower) || qLower.startsWith(fLower.split('.')[0]);
    });

    if (match) {
      return serveFile(path.join(imgDir, match));
    }
  }

  return new NextResponse('Not Found', { status: 404 });
}

function serveFile(filePath: string) {
  const buffer = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
  };
  return new NextResponse(buffer, {
    headers: {
      'Content-Type': contentType[ext] || 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
