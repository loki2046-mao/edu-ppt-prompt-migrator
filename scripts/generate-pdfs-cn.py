#!/usr/bin/env python3
"""
PDF Generator with Chinese Support
使用系统自带中文字体生成 PDF
"""

import sys
import os
from pathlib import Path

# 添加下载的 fpdf 到路径
sys.path.insert(0, '/tmp')

try:
    from fpdf import FPDF
except ImportError as e:
    print(f"❌ 无法加载 fpdf: {e}")
    sys.exit(1)

class PDF(FPDF):
    def __init__(self):
        super().__init__()
        # 添加中文字体 - 使用系统自带的 STHeiti
        font_path = '/System/Library/Fonts/STHeiti Light.ttc'
        if os.path.exists(font_path):
            self.add_font('STHeiti', '', font_path, uni=True)
            self.add_font('STHeiti', 'B', font_path, uni=True)
            self.has_chinese_font = True
        else:
            self.has_chinese_font = False
    
    def header(self):
        pass
    
    def footer(self):
        self.set_y(-15)
        if self.has_chinese_font:
            self.set_font('STHeiti', '', 8)
        else:
            self.set_font('helvetica', 'I', 8)
        self.cell(0, 10, f'第 {self.page_no()} 页', align='C')

def parse_markdown_line(line):
    """解析 Markdown 行，返回类型和清理后的文本"""
    line = line.rstrip()
    
    if not line:
        return 'empty', ''
    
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
    
    # 粗体和斜体
    else:
        # 处理粗体 **text**
        import re
        line = re.sub(r'\*\*(.+?)\*\*', r'\1', line)
        # 处理斜体 *text*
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
    
    # 创建 PDF
    pdf = PDF()
    pdf.add_page()
    pdf.set_auto_page_break(auto=True, margin=15)
    
    lines = content.split('\n')
    in_code_block = False
    code_content = []
    
    for line in lines:
        line_type, text = parse_markdown_line(line)
        
        # 处理代码块
        if line_type == 'code_marker':
            if in_code_block:
                # 结束代码块，输出收集的内容
                if code_content:
                    pdf.set_font('STHeiti' if pdf.has_chinese_font else 'courier', '', 9)
                    pdf.set_fill_color(240, 240, 240)
                    code_text = '\n'.join(code_content)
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
        
        # 处理标题
        if line_type == 'h1':
            if pdf.has_chinese_font:
                pdf.set_font('STHeiti', 'B', 18)
            else:
                pdf.set_font('helvetica', 'B', 18)
            pdf.ln(3)
            pdf.multi_cell(0, 10, text)
            pdf.ln(3)
        
        elif line_type == 'h2':
            if pdf.has_chinese_font:
                pdf.set_font('STHeiti', 'B', 14)
            else:
                pdf.set_font('helvetica', 'B', 14)
            pdf.ln(2)
            pdf.multi_cell(0, 8, text)
            pdf.ln(1)
        
        elif line_type == 'h3':
            if pdf.has_chinese_font:
                pdf.set_font('STHeiti', 'B', 12)
            else:
                pdf.set_font('helvetica', 'B', 12)
            pdf.multi_cell(0, 7, text)
        
        elif line_type == 'h4':
            if pdf.has_chinese_font:
                pdf.set_font('STHeiti', 'B', 11)
            else:
                pdf.set_font('helvetica', 'B', 11)
            pdf.multi_cell(0, 6, text)
        
        # 处理列表
        elif line_type == 'list':
            if pdf.has_chinese_font:
                pdf.set_font('STHeiti', '', 10)
            else:
                pdf.set_font('helvetica', '', 10)
            pdf.cell(5, 6, '•', new_x='RIGHT', new_y='TOP')
            pdf.multi_cell(0, 6, text)
        
        # 处理引用
        elif line_type == 'quote':
            if pdf.has_chinese_font:
                pdf.set_font('STHeiti', '', 10)
            else:
                pdf.set_font('helvetica', 'I', 10)
            pdf.set_text_color(80, 80, 80)
            pdf.multi_cell(0, 6, text)
            pdf.set_text_color(0, 0, 0)
        
        # 处理表格（简化显示）
        elif line_type == 'table':
            if '|' in text and not text.replace('|', '').replace('-', '').replace(' ', ''):
                continue  # 跳过分隔线
            if pdf.has_chinese_font:
                pdf.set_font('STHeiti', '', 9)
            else:
                pdf.set_font('helvetica', '', 9)
            pdf.multi_cell(0, 5, text.replace('|', ' | '))
        
        # 普通文本
        else:
            if pdf.has_chinese_font:
                pdf.set_font('STHeiti', '', 10)
            else:
                pdf.set_font('helvetica', '', 10)
            pdf.multi_cell(0, 6, text)
    
    # 保存
    try:
        pdf.output(str(pdf_path))
        print(f"✅ 已生成 PDF: {pdf_path}")
        return True
    except Exception as e:
        print(f"❌ 生成 PDF 失败: {e}")
        return False

def main():
    """主函数 - 生成所有主题的 PDF"""
    
    base_dir = Path("./output/2026-03-05-批量生成5主题")
    
    if not base_dir.exists():
        print(f"❌ 目录不存在: {base_dir}")
        return
    
    print("🚀 开始生成 PDF 文件...\n")
    
    success_count = 0
    failed_count = 0
    
    # 遍历所有主题文件夹
    for topic_dir in sorted(base_dir.iterdir()):
        if topic_dir.is_dir() and not topic_dir.name.startswith('.') and not topic_dir.name == 'README.md':
            # 查找 MD 文件
            md_files = list(topic_dir.glob('*.md'))
            if md_files:
                md_file = md_files[0]
                pdf_file = md_file.with_suffix('.pdf')
                
                print(f"📄 处理: {topic_dir.name}")
                if generate_pdf_from_md(md_file, pdf_file):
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
