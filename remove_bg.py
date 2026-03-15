import sys
from PIL import Image

def remove_background(input_path, output_path, tolerance=30):
    try:
        img = Image.open(input_path).convert("RGBA")
        datas = img.getdata()
        
        # We assume the top-left pixel is the background color
        # In this case it's probably whitish. Let's target any near-white pixels.
        new_data = []
        for item in datas:
            # Change all white (also shades of whites)
            # to transparent
            if item[0] in range(255-tolerance, 256) and \
               item[1] in range(255-tolerance, 256) and \
               item[2] in range(255-tolerance, 256):
                new_data.append((255, 255, 255, 0)) # Fully transparent
            else:
                new_data.append(item)
                
        img.putdata(new_data)
        img.save(output_path, "PNG")
        print(f"Successfully processed {input_path} -> {output_path}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    remove_background("Master.jpeg", "Master.png", tolerance=60)
