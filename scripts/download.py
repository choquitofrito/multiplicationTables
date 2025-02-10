import os
import requests

# Configuration
ACCESS_KEY = "cge6GCDd4-HwyNJazM_V0AEjwyXCRui71ICt7W1-jZo"  # Replace with your Unsplash API Key
QUERY = "animals"
IMAGE_COUNT = 15
SAVE_FOLDER = "../themes/nature_images"

# Create folder if it doesn't exist
os.makedirs(SAVE_FOLDER, exist_ok=True)

# Fetch images from Unsplash
url = f"https://api.unsplash.com/search/photos?query={QUERY}&per_page={IMAGE_COUNT}&client_id={ACCESS_KEY}"
response = requests.get(url).json()


file_count_before = len(os.listdir(SAVE_FOLDER))

# Download images
for idx, photo in enumerate(response["results"]):
    image_url = photo["urls"]["full"]
    image_data = requests.get(image_url).content

    # count files in folder
    file_count = len(os.listdir(SAVE_FOLDER))

    # file_path = os.path.join(SAVE_FOLDER, f"space_{idx+1}.jpg")
    file_path = os.path.join(SAVE_FOLDER, f"image_{idx+file_count_before+1}.jpg")

    with open(file_path, "wb") as f:
        f.write(image_data)
        
    print(f"Downloaded: {file_path}")

print("All images downloaded successfully!")
