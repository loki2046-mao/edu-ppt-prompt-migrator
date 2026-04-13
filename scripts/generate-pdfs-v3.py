#!/usr/bin/env python3
"""
PDF Generator v3 - Simplified
"""

import sys
import os
from pathlib import Path

script_dir = Path(__file__).parent.parent
lib_path = script_dir / 'lib'
if lib_path.exists():
    sys.path.insert(0, str(lib_path))

from fpdf import FPDF

class PDF(FPDF):
    def __init__(self):
        super().__init__(orientation='L', unit='mm', format='A4')
        self.has_chinese_font = False
        font_paths = [
            '/System/Library/Fonts/STHeiti Light.ttc',
            '/System/Library/Fonts/STHeiti Medium.ttc',
        ]
        for font_path in font_paths:
            if os.path.exists(font_path):
                try:
                    self.add_font('CN', '', font_path)
                    self.add_font('CN', 'B', font_path)
                    self.has_chinese_font = True
                    break
                except:
                    pass
    
    def footer(self):
        self.set_y(-15)
        if self.has_chinese_font:
            self.set_font('CN', '', 8)
            self.cell(0, 10, f'第 {self.page_no()} 页', align='C')

def generate_pdf(md_path, pdf_path):
    md_file = Path(md_path)
    if not md_file.exists():
        return False
    
    with open(md_file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    pdf = PDF()
    pdf.add_page()
    pdf.set_auto_page_break(auto=True, margin=15)
    
    font = 'CN' if pdf.has_chinese_font else 'helvetica'
    
    lines = content.split('\n')
    
    for line in lines:
        line = line.strip()
        if not line:
            pdf.ln(3)
            continue
        
        # 简单处理：根据行首判断格式
        if line.startswith('# '):
            pdf.set_font(font, 'B', 18)
            pdf.ln(3)
            pdf.cell(0, 10, line[2:], new_x='LMARGIN', new_y='NEXT')
        elif line.startswith('## '):
            pdf.set_font(font, 'B', 14)
            pdf.ln(2)
            pdf.cell(0, 8, line[3:], new_x='LMARGIN', new_y='NEXT')
        elif line.startswith('### '):
            pdf.set_font(font, 'B', 11)
            pdf.cell(0, 7, line[4:], new_x='LMARGIN', new_y='NEXT')
        elif line.startswith('- '):
            pdf.set_font(font, '', 10)
            pdf.cell(0, 6, f'  • {line[2:]}', new_x='LMARGIN', new_y='NEXT')
        elif line.startswith('**') and line.endswith('**'):
            pdf.set_font(font, 'B', 10)
            pdf.cell(0, 6, line.replace('**', ''), new_x='LMARGIN', new_y='NEXT')
        elif line == '---':
            pdf.ln(2)
            pdf.line(15, pdf.get_y(), 282, pdf.get_y())
            pdf.ln(2)
        elif '|' in line and line.startswith('|'):
            # 表格行 - 简化显示
            cells = [c.strip() for c in line.split('|') if c.strip()]
            if cells and not all(set(c) <= set(' -|') for c in cells):
                pdf.set_font(font, '', 9)
                pdf.cell(0, 5, ' | '.join(cells), new_x='LMARGIN', new_y='NEXT')
        else:
            # 普通文本
            pdf.set_font(font, '', 10)
            pdf.cell(0, 6, line, new_x='LMARGIN', new_y='NEXT')
    
    try:
        pdf.output(str(pdf_path))
        return True
    except Exception as e:
        print(f"  错误: {e}")
        return False

def main():
    base_dir = Path("./output/2026-03-05-批量生成5主题")
    
    if not base_dir.exists():
        print(f"❌ 目录不存在: {base_dir}")
        return
    
    print("🚀 开始生成 PDF 文件...\n")
    
    success = 0
    failed = 0
    
    for topic_dir in sorted(base_dir.iterdir()):
        if topic_dir.is_dir() and not topic_dir.name.startswith('.'):
            md_files = list(topic_dir.glob('*.md'))
            if md_files:
                md_file = md_files[0]
                pdf_file = md_file.with_suffix('.pdf')
                
                print(f"📄 {topic_dir.name}")
                if generate_pdf(md_file, pdf_file):
                    size = pdf_file.stat().st_size / 1024
                    print(f"   ✅ {pdf_file.name} ({size:.1f} KB)")
                    success += 1
                else:
                    print(f"   ❌ 失败")
                    failed += 1
    
    print(f"\n{'='*50}")
    print(f"✅ 成功: {success} | ❌ 失败: {failed}")
    print(f"{'='*50}")

if __name__ == "__main__":
    main()
