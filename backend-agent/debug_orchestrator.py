import asyncio
import os
import sys
import traceback
from dotenv import load_dotenv

# Redirect output to file
log_file = open("debug_output.txt", "w", encoding="utf-8")
sys.stdout = log_file
sys.stderr = log_file

print("Starting debug script...")

try:
    load_dotenv()
    print("Environment variables loaded.")

    try:
        from orchestrator import OrchestratorEngine
        print("OrchestratorEngine imported successfully.")
    except ImportError as e:
        print(f"Failed to import OrchestratorEngine: {e}")
        traceback.print_exc()
        log_file.close()
        exit(1)

    async def main():
        api_key = os.getenv("MISTRAL_API_KEY")
        if not api_key:
            print("MISTRAL_API_KEY not found in .env")
            return

        print("Initializing OrchestratorEngine...")
        try:
            orchestrator = OrchestratorEngine(api_key)
            print("OrchestratorEngine initialized.")
        except Exception as e:
            print(f"Failed to initialize OrchestratorEngine: {e}")
            traceback.print_exc()
            return

        query = "Analyse pidgeotto au niveau 5. Donne ses stats, types, forces, faiblesses et rôle optimal."
        print(f"Processing query: {query}")
        
        try:
            result = await orchestrator.process(query) # Note: changed from process_request to process based on orchestrator.py
            print("Result received successfully.")
            print(f"Result content: {result}")
        except Exception as e:
            print(f"Error processing request: {e}")
            traceback.print_exc()

    if __name__ == "__main__":
        asyncio.run(main())

except Exception as e:
    print(f"Unhandled exception at top level: {e}")
    traceback.print_exc()
finally:
    print("Script finished.")
    log_file.close()
