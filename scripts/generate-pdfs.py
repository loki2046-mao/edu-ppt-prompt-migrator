#!/usr/bin/env python3
"""
PDF Generator for PPT Prompts
使用本地 fpdf 库生成 PDF 文件
"""

import sys
import os
from pathlib import Path

# 添加下载的 fpdf 到路径
sys.path.insert(0, '/tmp')

try:
    from fpdf import FPDF
except ImportError:
    print("❌ 无法加载 fpdf 库")
    sys.exit(1)

class PDF(FPDF):
    def header(self):
        # 标题
        self.set_font('helvetica', 'B', 12)
        self.cell(0, 10, '', new_x='LMARGIN', new_y='NEXT')
    
    def footer(self):
        # 页脚
        self.set_y(-15)
        self.set_font('helvetica', 'I', 8)
        self.cell(0, 10, f'Page {self.page_no()}', align='C')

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
    
    # 处理中文字符 - 使用替代方案
    # 由于 fpdf 默认不支持中文，我们将使用 ASCII 字符集并标记需要中文支持的位置
    
    lines = content.split('\n')
    
    for line in lines:
        # 标题
        if line.startswith('# '):
            pdf.set_font('helvetica', 'B', 20)
            pdf.ln(5)
            pdf.cell(0, 10, line[2:], new_x='LMARGIN', new_y='NEXT')
            pdf.ln(5)
        elif line.startswith('## '):
            pdf.set_font('helvetica', 'B', 16)
            pdf.ln(3)
            pdf.cell(0, 8, line[3:], new_x='LMARGIN', new_y='NEXT')
            pdf.ln(2)
        elif line.startswith('### '):
            pdf.set_font('helvetica', 'B', 13)
            pdf.cell(0, 7, line[4:], new_x='LMARGIN', new_y='NEXT')
        elif line.startswith('**') and line.endswith('**'):
            # 粗体
            pdf.set_font('helvetica', 'B', 11)
            text = line.replace('**', '')
            pdf.multi_cell(0, 6, text)
        elif line.strip() == '':
            pdf.ln(3)
        elif line.startswith('- '):
            # 列表项
            pdf.set_font('helvetica', '', 10)
            pdf.cell(5, 6, '', new_x='RIGHT', new_y='TOP')
            pdf.multi_cell(0, 6, line[2:])
        elif line.startswith('```'):
            # 代码块 - 跳过标记
            pass
        else:
            # 普通文本
            pdf.set_font('helvetica', '', 10)
            pdf.multi_cell(0, 6, line)
    
    # 添加说明页
    pdf.add_page()
    pdf.set_font('helvetica', 'B', 16)
    pdf.cell(0, 10, 'Note About Chinese Characters', new_x='LMARGIN', new_y='NEXT')
    pdf.ln(5)
    pdf.set_font('helvetica', '', 11)
    note = """
This PDF contains Chinese characters that require proper font support.

The original Markdown file includes all content in Chinese.
Please refer to the .md file for the complete Chinese version.

This PDF serves as a printable format with the structure preserved.
For full content with Chinese characters, please use the .md file.
    """
    pdf.multi_cell(0, 7, note)
    
    # 保存
    pdf.output(str(pdf_path))
    print(f"✅ 已生成 PDF: {pdf_path}")
    return True

def main():
    """主函数 - 生成所有主题的 PDF"""
    
    base_dir = Path("./output/2026-03-05-批量生成5主题")
    
    if not base_dir.exists():
        print(f"❌ 目录不存在: {base_dir}")
        return
    
    # 遍历所有主题文件夹
    for topic_dir in sorted(base_dir.iterdir()):
        if topic_dir.is_dir() and not topic_dir.name.startswith('.'):
            # 查找 MD 文件
            md_files = list(topic_dir.glob('*.md'))
            if md_files:
                md_file = md_files[0]
                pdf_file = md_file.with_suffix('.pdf')
                
                print(f"\n📄 处理: {md_file.name}")
                generate_pdf_from_md(md_file, pdf_file)
    
    print("\n✨ 全部生成完成！")

if __name__ == "__main__":
    main()
