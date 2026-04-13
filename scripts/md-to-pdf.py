#!/usr/bin/env python3
"""
Markdown to PDF Converter
用于将PPT提示词MD文件转换为PDF格式
"""

import os
import sys
import glob
from datetime import datetime
from pathlib import Path

def convert_md_to_pdf(md_path, pdf_path=None):
    """Convert markdown file to PDF"""
    md_file = Path(md_path)
    if not md_file.exists():
        print(f"❌ 文件不存在: {md_path}")
        return False
    
    if pdf_path is None:
        pdf_path = md_file.with_suffix('.pdf')
    
    # 读取markdown内容
    with open(md_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 创建简单的HTML版本（用于打印/PDF）
    html_content = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>{md_file.stem}</title>
    <style>
        @page {{ size: 16:9; margin: 2cm; }}
        body {{
            font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
            font-size: 14pt;
            line-height: 1.8;
            color: #333;
            max-width: 100%;
            margin: 0 auto;
            padding: 40px;
        }}
        h1 {{
            font-size: 28pt;
            color: #1a1a1a;
            border-bottom: 3px solid #333;
            padding-bottom: 10px;
            margin-top: 0;
        }}
        h2 {{
            font-size: 20pt;
            color: #2a2a2a;
            border-bottom: 1px solid #999;
            padding-bottom: 5px;
            margin-top: 30px;
        }}
        h3 {{
            font-size: 16pt;
            color: #3a3a3a;
            margin-top: 20px;
        }}
        code {{
            background: #f4f4f4;
            padding: 2px 6px;
            border-radius: 3px;
            font-family: "Consolas", monospace;
            font-size: 12pt;
        }}
        pre {{
            background: #f8f8f8;
            padding: 15px;
            border-radius: 5px;
            overflow-x: auto;
            border-left: 4px solid #333;
        }}
        blockquote {{
            border-left: 4px solid #666;
            margin: 0;
            padding-left: 20px;
            color: #555;
        }}
        table {{
            border-collapse: collapse;
            width: 100%;
            margin: 20px 0;
        }}
        th, td {{
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
        }}
        th {{
            background: #f0f0f0;
            font-weight: bold;
        }}
        hr {{
            border: none;
            border-top: 2px solid #ddd;
            margin: 30px 0;
        }}
        .page-break {{
            page-break-after: always;
        }}
    </style>
</head>
<body>
{markdown_to_html(content)}
</body>
</html>"""
    
    # 保存HTML中间文件
    html_path = md_file.with_suffix('.html')
    with open(html_path, 'w', encoding='utf-8') as f:
        f.write(html_content)
    
    print(f"✅ 已生成HTML: {html_path}")
    print(f"   请使用浏览器打印功能转换为PDF")
    print(f"   或安装wkhtmltopdf后使用: wkhtmltopdf {html_path} {pdf_path}")
    
    return True

def markdown_to_html(md_content):
    """Simple markdown to HTML conversion"""
    import re
    
    html = md_content
    
    # Headers
    html = re.sub(r'^### (.+)$', r'<h3>\1</h3>', html, flags=re.MULTILINE)
    html = re.sub(r'^## (.+)$', r'<h2>\1</h2>', html, flags=re.MULTILINE)
    html = re.sub(r'^# (.+)$', r'<h1>\1</h1>', html, flags=re.MULTILINE)
    
    # Code blocks
    html = re.sub(r'```(\w+)?\n(.*?)```', r'<pre><code>\2</code></pre>', html, flags=re.DOTALL)
    
    # Inline code
    html = re.sub(r'`([^`]+)`', r'<code>\1</code>', html)
    
    # Bold and italic
    html = re.sub(r'\*\*\*(.+?)\*\*\*', r'<strong><em>\1</em></strong>', html)
    html = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', html)
    html = re.sub(r'\*(.+?)\*', r'<em>\1</em>', html)
    
    # Lists
    html = re.sub(r'^\s*- (.+)$', r'<li>\1</li>', html, flags=re.MULTILINE)
    html = re.sub(r'(<li>.*</li>\n)+', r'<ul>\g<0></ul>', html)
    
    # Tables (simple)
    lines = html.split('\n')
    in_table = False
    table_lines = []
    result_lines = []
    
    for line in lines:
        if '|' in line and not line.strip().startswith('<'):
            if not in_table:
                in_table = True
                result_lines.append('<table>')
            # Parse table row
            cells = [c.strip() for c in line.split('|') if c.strip()]
            if cells and not all(c.replace('-', '') == '' for c in cells):
                result_lines.append('<tr>')
                for cell in cells:
                    result_lines.append(f'<td>{cell}</td>')
                result_lines.append('</tr>')
        else:
            if in_table:
                in_table = False
                result_lines.append('</table>')
            result_lines.append(line)
    
    if in_table:
        result_lines.append('</table>')
    
    html = '\n'.join(result_lines)
    
    # Horizontal rules
    html = re.sub(r'^---+$', r'<hr>', html, flags=re.MULTILINE)
    
    # Paragraphs
    paragraphs = html.split('\n\n')
    new_paragraphs = []
    for p in paragraphs:
        p = p.strip()
        if p and not p.startswith('<'):
            p = f'<p>{p}</p>'
        new_paragraphs.append(p)
    html = '\n\n'.join(new_paragraphs)
    
    return html

def create_output_structure(base_dir, topics):
    """
    创建规范的输出目录结构
    
    格式: YYYY-MM-DD-描述/序号-主题名称/主题文件.md + 主题文件.pdf
    """
    today = datetime.now().strftime("%Y-%m-%d")
    output_dir = Path(base_dir) / f"{today}-批量生成{len(topics)}主题"
    output_dir.mkdir(parents=True, exist_ok=True)
    
    for i, topic in enumerate(topics, 1):
        topic_dir = output_dir / f"{i:02d}-{topic}"
        topic_dir.mkdir(exist_ok=True)
        print(f"📁 创建目录: {topic_dir}")
    
    return output_dir

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("用法: python md-to-pdf.py <md文件路径>")
        sys.exit(1)
    
    md_file = sys.argv[1]
    convert_md_to_pdf(md_file)
