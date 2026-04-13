#!/usr/bin/env python3
"""
PDF Generator with Chinese Support v2
使用本地安装的 fpdf2 库
"""

import sys
import os
from pathlib import Path

# 添加本地库路径
script_dir = Path(__file__).parent.parent
lib_path = script_dir / 'lib'
if lib_path.exists():
    sys.path.insert(0, str(lib_path))

try:
    from fpdf import FPDF
    print(f"✅ fpdf 库加载成功: {FPDF.__module__}")
except ImportError as e:
    print(f"❌ 无法加载 fpdf: {e}")
    sys.exit(1)

class PDF(FPDF):
    def __init__(self):
        super().__init__()
        self.has_chinese_font = False
        # 尝试添加中文字体 - 使用系统自带的 STHeiti
        font_paths = [
            '/System/Library/Fonts/STHeiti Light.ttc',
            '/System/Library/Fonts/STHeiti Medium.ttc',
            '/System/Library/Fonts/PingFang.ttc',
            '/Library/Fonts/Arial Unicode.ttf',
        ]
        for font_path in font_paths:
            if os.path.exists(font_path):
                try:
                    self.add_font('Chinese', '', font_path, uni=True)
                    self.add_font('Chinese', 'B', font_path, uni=True)
                    self.has_chinese_font = True
                    print(f"  📌 使用字体: {font_path}")
                    break
                except Exception as e:
                    continue
        
        if not self.has_chinese_font:
            print("  ⚠️ 未找到中文字体，使用默认字体")
    
    def header(self):
        pass
    
    def footer(self):
        self.set_y(-15)
        if self.has_chinese_font:
            self.set_font('Chinese', '', 8)
            self.cell(0, 10, f'第 {self.page_no()} 页', align='C')
        else:
            self.set_font('helvetica', 'I', 8)
            self.cell(0, 10, f'Page {self.page_no()}', align='C')

def parse_markdown_line(line):
    """解析 Markdown 行"""
    line = line.rstrip()
    
    if not line:
        return 'empty', ''
    
    # 分隔线
    if line.strip() == '---':
        return 'hr', ''
    
    # 标题
    if line.startswith('# '):
        return 'h1', line[2:]
    elif line.startswith('## '):
        return 'h2', line[3:]
    elif line.startswith('### '):
        return 'h3', line[4:]
    elif line.startswith('#### '):
        return 'h4', line[5:]
    
    # 代码块
    elif line.startswith('```'):
        return 'code_marker', line
    
    # 列表
    elif line.startswith('- ') or line.startswith('* '):
        return 'list', line[2:]
    
    # 表格
    elif line.startswith('|'):
        return 'table', line
    
    # 引用
    elif line.startswith('>'):
        return 'quote', line[1:].strip()
    
    # 普通文本 - 处理格式标记
    else:
        import re
        # 移除粗体和斜体标记
        line = re.sub(r'\*\*\*(.+?)\*\*\*', r'\1', line)
        line = re.sub(r'\*\*(.+?)\*\*', r'\1', line)
        line = re.sub(r'\*(.+?)\*', r'\1', line)
        return 'text', line

def generate_pdf_from_md(md_path, pdf_path):
    """从 MD 文件生成 PDF"""
    
    md_file = Path(md_path)
    if not md_file.exists():
        print(f"❌ 文件不存在: {md_path}")
        return False
    
    # 读取 MD 内容
    with open(md_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 创建 PDF (A4 横向)
    pdf = PDF()
    pdf.add_page(orientation='L')  # 横向
    pdf.set_auto_page_break(auto=True, margin=15)
    
    lines = content.split('\n')
    in_code_block = False
    code_content = []
    
    for line in lines:
        line_type, text = parse_markdown_line(line)
        
        # 处理代码块
        if line_type == 'code_marker':
            if in_code_block:
                if code_content:
                    if pdf.has_chinese_font:
                        pdf.set_font('Chinese', '', 9)
                    else:
                        pdf.set_font('courier', '', 9)
                    pdf.set_fill_color(245, 245, 245)
                    code_text = '\n'.join(code_content[:30])  # 限制行数
                    pdf.multi_cell(0, 5, code_text, fill=True)
                    pdf.ln(2)
                code_content = []
                in_code_block = False
            else:
                in_code_block = True
            continue
        
        if in_code_block:
            code_content.append(line)
            continue
        
        # 处理空行
        if line_type == 'empty':
            pdf.ln(2)
            continue
        
        # 处理分隔线
        if line_type == 'hr':
            pdf.ln(2)
            pdf.line(10, pdf.get_y(), 287, pdf.get_y())
            pdf.ln(2)
            continue
        
        font_name = 'Chinese' if pdf.has_chinese_font else 'helvetica'
        
        # 处理标题
        if line_type == 'h1':
            pdf.set_font(font_name, 'B', 20)
            pdf.ln(3)
            pdf.multi_cell(0, 10, text)
            pdf.ln(3)
        
        elif line_type == 'h2':
            pdf.set_font(font_name, 'B', 15)
            pdf.ln(2)
            pdf.multi_cell(0, 8, text)
            pdf.ln(1)
        
        elif line_type == 'h3':
            pdf.set_font(font_name, 'B', 12)
            pdf.multi_cell(0, 7, text)
        
        elif line_type == 'h4':
            pdf.set_font(font_name, 'B', 11)
            pdf.multi_cell(0, 6, text)
        
        # 处理列表
        elif line_type == 'list':
            pdf.set_font(font_name, '', 10)
            pdf.multi_cell(0, 6, f'  • {text}')
        
        # 处理引用
        elif line_type == 'quote':
            pdf.set_font(font_name, '', 10)
            pdf.set_text_color(80, 80, 80)
            pdf.multi_cell(0, 6, f'"{text}"')
            pdf.set_text_color(0, 0, 0)
        
        # 处理表格
        elif line_type == 'table':
            if '|' in text:
                cells = [c.strip() for c in text.split('|') if c.strip()]
                if cells and not all(set(c) <= set(' -|') for c in cells):
                    pdf.set_font(font_name, '', 9)
                    pdf.multi_cell(0, 5, ' | '.join(cells))
        
        # 普通文本
        else:
            pdf.set_font(font_name, '', 10)
            pdf.multi_cell(0, 6, text)
    
    # 保存
    try:
        pdf.output(str(pdf_path))
        return True
    except Exception as e:
        print(f"❌ 保存 PDF 失败: {e}")
        return False

def main():
    """主函数"""
    
    base_dir = Path("./output/2026-03-05-批量生成5主题")
    
    if not base_dir.exists():
        print(f"❌ 目录不存在: {base_dir}")
        return
    
    print("🚀 开始生成 PDF 文件...\n")
    
    success_count = 0
    failed_count = 0
    
    for topic_dir in sorted(base_dir.iterdir()):
        if topic_dir.is_dir() and not topic_dir.name.startswith('.'):
            md_files = list(topic_dir.glob('*.md'))
            if md_files:
                md_file = md_files[0]
                pdf_file = md_file.with_suffix('.pdf')
                
                # 检查 PDF 是否已存在且较新
                if pdf_file.exists() and pdf_file.stat().st_mtime > md_file.stat().st_mtime:
                    print(f"⏩ 跳过（已是最新）: {topic_dir.name}")
                    continue
                
                print(f"📄 处理: {topic_dir.name}")
                if generate_pdf_from_md(md_file, pdf_file):
                    file_size = pdf_file.stat().st_size / 1024
                    print(f"✅ 已生成 PDF: {pdf_file.name} ({file_size:.1f} KB)")
                    success_count += 1
                else:
                    failed_count += 1
    
    print(f"\n{'='*50}")
    print(f"✨ 生成完成！")
    print(f"✅ 成功: {success_count}")
    print(f"❌ 失败: {failed_count}")
    print(f"{'='*50}")

if __name__ == "__main__":
    main()
