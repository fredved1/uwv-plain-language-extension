#!/usr/bin/env python3
"""
Quick script to create basic UWV Helper icons
"""

from PIL import Image, ImageDraw, ImageFont
import os

# Create icons directory
os.makedirs('icons', exist_ok=True)

# Icon sizes needed for Chrome extension
sizes = [16, 32, 48, 128]

# Colors
bg_color = '#667eea'  # UWV blue gradient start
text_color = 'white'

for size in sizes:
    # Create image
    img = Image.new('RGBA', (size, size), bg_color)
    draw = ImageDraw.Draw(img)
    
    # Add text (scale font to size)
    font_size = max(8, size // 4)
    try:
        font = ImageFont.truetype('/System/Library/Fonts/Arial.ttf', font_size)
    except:
        font = ImageFont.load_default()
    
    # Draw magnifying glass emoji or U for UWV
    text = "🔍" if size >= 32 else "U"
    
    # Get text size and center it
    bbox = draw.textbbox((0, 0), text, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    
    x = (size - text_width) // 2
    y = (size - text_height) // 2
    
    # Draw text
    draw.text((x, y), text, fill=text_color, font=font)
    
    # Save icon
    filename = f'icons/icon{size}.png'
    img.save(filename, 'PNG')
    print(f'✅ Created {filename}')

print('\n🎉 All icons created!')
print('Icons are basic - replace with professional designs later')