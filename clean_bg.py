from rembg import remove
from PIL import Image

def remove_background(input_path, output_path):
    try:
        print(f"Loading {input_path}...")
        input_image = Image.open(input_path)
        print("Removing background with rembg (this might take a few seconds to download the model on the first run)...")
        output_image = remove(input_image)
        output_image.save(output_path, "PNG")
        print(f"Successfully saved clean cutout to {output_path}")
    except Exception as e:
        print(f"Error during background removal: {e}")

if __name__ == "__main__":
    remove_background("Master.jpeg", "Master.png")
