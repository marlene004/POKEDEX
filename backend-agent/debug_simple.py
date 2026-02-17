
try:
    with open("debug_simple.txt", "w") as f:
        f.write("Hello from simple debug script!")
    print("File written successfully.")
except Exception as e:
    print(f"Error writing file: {e}")
