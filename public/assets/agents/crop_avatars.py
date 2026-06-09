import os
import sys

# Ensure pillow is installed
try:
    from PIL import Image
except ImportError:
    print("Pillow not found. Installing pillow...")
    os.system(sys.executable + " -m pip install pillow")
    from PIL import Image

def main():
    image_path = 'assets/agents/agent-lineup.png'
    if not os.path.exists(image_path):
        # fallback path for container environment mount
        image_path = '/app/assets/agents/agent-lineup.png'
        if not os.path.exists(image_path):
            print(f"Error: {image_path} not found.")
            return

    img = Image.open(image_path)
    W, H = img.size
    print(f"Original image size: {W}x{H}")

    # We want 5 agents: Strategy (1), Marketing (2), Sales (3), Finance (4), Operations (5)
    # The agents are arranged horizontally in the lineup.
    col_width = W / 5.0
    
    # We want to crop square avatars. Let's make the square size equal to the column width
    # and center it vertically if height is larger, or vice versa.
    avatar_size = min(col_width, H)
    
    # If the column width is smaller than height, we center vertically
    y_offset = (H - avatar_size) / 2.0 if H > col_width else 0.0

    output_names = [
        "agent-1-strategy.png",
        "agent-2-marketing.png",
        "agent-3-sales.png",
        "agent-4-finance.png",
        "agent-5-ops.png"
    ]

    out_dir = os.path.dirname(image_path)

    for i in range(5):
        # Calculate boundaries
        center_x = (i + 0.5) * col_width
        
        left = max(0.0, center_x - avatar_size / 2.0)
        right = min(float(W), center_x + avatar_size / 2.0)
        top = y_offset
        bottom = y_offset + avatar_size
        
        # Crop
        box = (int(left), int(top), int(right), int(bottom))
        cropped = img.crop(box)
        
        # Save
        out_path = os.path.join(out_dir, output_names[i])
        cropped.save(out_path)
        print(f"Saved cropped avatar to {out_path} (box: {box})")

if __name__ == '__main__':
    main()
